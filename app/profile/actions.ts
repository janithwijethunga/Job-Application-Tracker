"use server";

import { getSession } from "@/lib/auth/auth";
import { collections } from "@/lib/firebase";
import cloudinary from "@/lib/cloudinary";
import {
  AVATAR_FORMATS,
  CV_EXTENSIONS,
  MAX_AVATAR_BYTES,
  MAX_CV_BYTES,
  type SignedUpload,
} from "@/lib/uploads";
import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";

type Failure = { success: false; error: string };

// CVs saved before private storage was added have no `type`, and are public.
type StoredCv = {
  name: string;
  size: string;
  publicId: string;
  type?: "private" | "upload";
  uploadedAt: { toDate(): Date };
};

const avatarPrefix = (userId: string) => `jobright/avatars/avatar_${userId}_`;
const cvPrefix = (userId: string) => `jobright/cvs/cv_${userId}_`;

function getCloudinaryPublicIdFromUrl(url: string): string | null {
  const [, path] = url.split("/upload/");
  if (!path) return null;

  return path.replace(/^v\d+\//, "").replace(/\.[^/.]+$/, "");
}

/** Signs an upload, so the browser can send exactly this file to Cloudinary. */
function signUpload(
  resourceType: "image" | "raw",
  params: Record<string, string>
): SignedUpload {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) {
    throw new Error("Cloudinary environment variables are missing");
  }

  const fields: Record<string, string> = {
    ...params,
    overwrite: "false",
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const signature = cloudinary.utils.api_sign_request(fields, api_secret);

  return {
    url: `https://api.cloudinary.com/v1_1/${cloud_name}/${resourceType}/upload`,
    fields: { ...fields, api_key, signature },
  };
}

/** Removes a file that is no longer used. A failure here must not lose data. */
async function removeFile(
  publicId: string,
  resourceType: "image" | "raw",
  type: "private" | "upload"
) {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type,
      invalidate: true,
    });
  } catch (error) {
    console.warn("Could not delete a file from Cloudinary:", error);
  }
}

function fail(label: string, error: unknown): Failure {
  console.error(label, error);
  return { success: false, error: "Something went wrong. Please try again." };
}

// 1. Avatar

export async function createAvatarUploadAction(file: {
  size: number;
}): Promise<{ success: true; upload: SignedUpload } | Failure> {
  try {
    const session = await getSession();
    if (!session?.user) return { success: false, error: "Unauthorized" };
    if (!(file?.size > 0 && file.size <= MAX_AVATAR_BYTES)) {
      return { success: false, error: "Choose an image under 5 MB." };
    }

    const upload = signUpload("image", {
      public_id: `${avatarPrefix(session.user.id)}${randomUUID()}`,
      allowed_formats: AVATAR_FORMATS.join(","),
      transformation: "c_fill,g_face,h_400,w_400/f_webp,q_auto",
    });

    return { success: true, upload };
  } catch (error) {
    return fail("Avatar signing error:", error);
  }
}

export async function saveAvatarAction(
  publicId: string
): Promise<{ success: true; url: string } | Failure> {
  try {
    const session = await getSession();
    if (!session?.user) return { success: false, error: "Unauthorized" };
    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(avatarPrefix(session.user.id))
    ) {
      return { success: false, error: "Invalid file" };
    }

    // Throws when the file was never uploaded.
    const file = await cloudinary.api.resource(publicId, {
      resource_type: "image",
      type: "upload",
    });

    const userRef = collections.users.doc(session.user.id);
    const user = (await userRef.get()).data();
    const oldPublicId: string | null =
      user?.avatarPublicId ||
      (user?.image?.includes("res.cloudinary.com")
        ? getCloudinaryPublicIdFromUrl(user.image)
        : null);

    await userRef.update({ image: file.secure_url, avatarPublicId: publicId });

    // Only once the new photo is saved.
    if (oldPublicId && oldPublicId !== publicId) {
      await removeFile(oldPublicId, "image", "upload");
    }

    revalidatePath("/profile");
    return { success: true, url: file.secure_url };
  } catch (error) {
    return fail("Avatar save error:", error);
  }
}

// 2. CV

export async function createCVUploadAction(file: {
  name: string;
  size: number;
}): Promise<{ success: true; upload: SignedUpload } | Failure> {
  try {
    const session = await getSession();
    if (!session?.user) return { success: false, error: "Unauthorized" };

    const extension = String(file?.name).split(".").pop()?.toLowerCase() ?? "";
    if (!CV_EXTENSIONS.includes(extension)) {
      return { success: false, error: "Choose a PDF or Word file." };
    }
    if (!(file.size > 0 && file.size <= MAX_CV_BYTES)) {
      return { success: false, error: "Choose a file under 10 MB." };
    }

    // `private` files can't be opened by URL. See app/api/cv/route.ts.
    const upload = signUpload("raw", {
      public_id: `${cvPrefix(session.user.id)}${randomUUID()}.${extension}`,
      type: "private",
    });

    return { success: true, upload };
  } catch (error) {
    return fail("CV signing error:", error);
  }
}

export async function saveCVAction(publicId: string, fileName: string) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return { success: false, error: "Unauthorized" } as const;
    }
    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(cvPrefix(session.user.id))
    ) {
      return { success: false, error: "Invalid file" } as const;
    }

    // Throws when the file was never uploaded.
    const file = await cloudinary.api.resource(publicId, {
      resource_type: "raw",
      type: "private",
    });

    const userRef = collections.users.doc(session.user.id);
    const oldCv = (await userRef.get()).data()?.cv as StoredCv | undefined;

    // The size sent by the browser can be faked, so check the stored file.
    if (file.bytes > MAX_CV_BYTES) {
      if (oldCv?.publicId !== publicId) {
        await removeFile(publicId, "raw", "private");
      }
      return { success: false, error: "Choose a file under 10 MB." } as const;
    }

    const cv = {
      name: String(fileName).slice(0, 200),
      size: `${(file.bytes / (1024 * 1024)).toFixed(1)} MB`,
      publicId,
      type: "private",
    };
    await userRef.update({ cv: { ...cv, uploadedAt: new Date() } });

    // Only once the new CV is saved.
    if (oldCv?.publicId && oldCv.publicId !== publicId) {
      await removeFile(oldCv.publicId, "raw", oldCv.type ?? "upload");
    }

    revalidatePath("/profile");
    return {
      success: true,
      cv: { name: cv.name, size: cv.size, uploadedAt: "Just now" },
    } as const;
  } catch (error) {
    return fail("CV save error:", error);
  }
}

export async function deleteCVAction() {
  try {
    const session = await getSession();
    if (!session?.user) return { success: false, error: "Unauthorized" };

    const userRef = collections.users.doc(session.user.id);
    const cv = (await userRef.get()).data()?.cv as StoredCv | undefined;

    if (cv?.publicId) {
      // Not removeFile(): the user must know if their CV was not deleted.
      await cloudinary.uploader.destroy(cv.publicId, {
        resource_type: "raw",
        type: cv.type ?? "upload",
        invalidate: true,
      });
    }

    await userRef.update({ cv: FieldValue.delete() });

    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    return fail("CV delete error:", error);
  }
}

export async function getCVAction() {
  try {
    const session = await getSession();
    if (!session?.user) return null;

    const userRef = collections.users.doc(session.user.id);
    const cv = (await userRef.get()).data()?.cv as StoredCv | undefined;
    if (!cv) return null;

    return {
      name: cv.name,
      size: cv.size,
      uploadedAt: cv.uploadedAt.toDate().toLocaleDateString(),
    };
  } catch (error) {
    console.error("Fetch CV error:", error);
    return null;
  }
}