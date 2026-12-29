export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const MAX_CV_BYTES = 10 * 1024 * 1024;
export const AVATAR_FORMATS = ["png", "jpg", "webp"];
export const CV_EXTENSIONS = ["pdf", "doc", "docx"];

export interface SignedUpload {
  url: string;
  fields: Record<string, string>;
}

/** Sends a file from the browser straight to Cloudinary. Returns its public id. */
export async function uploadToCloudinary(
  file: File,
  { url, fields }: SignedUpload
): Promise<string> {
  const body = new FormData();
  Object.entries(fields).forEach(([key, value]) => body.append(key, value));
  body.append("file", file);

  const response = await fetch(url, { method: "POST", body });
  if (!response.ok) {
    throw new Error(`Upload failed (${response.status}): ${await response.text()}`);
  }

  return (await response.json()).public_id;
}