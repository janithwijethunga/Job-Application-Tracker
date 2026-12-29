import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/auth";
import cloudinary from "@/lib/cloudinary";
import { collections } from "@/lib/firebase";

const LINK_LIFETIME_SECONDS = 60;

/** Sends signed-in users to a short-lived download link for their own CV. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const user = await collections.users.doc(session.user.id).get();
  const cv = user.data()?.cv;
  if (!cv?.publicId) {
    return NextResponse.json({ error: "CV not found" }, { status: 404 });
  }

  // For raw files the extension is part of the public id, so format is empty.
  const url = cloudinary.utils.private_download_url(cv.publicId, "", {
    resource_type: "raw",
    type: cv.type ?? "upload",
    attachment: true,
    expires_at: Math.floor(Date.now() / 1000) + LINK_LIFETIME_SECONDS,
  });

  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}