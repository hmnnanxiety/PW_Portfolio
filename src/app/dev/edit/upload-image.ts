import type { ImageAsset } from "@/lib/project-schema";

export async function uploadImage(file: File): Promise<ImageAsset> {
  if (
    !["image/png", "image/jpeg", "image/webp", "image/avif"].includes(file.type)
  )
    throw new Error("Choose a PNG, JPEG, WebP or AVIF image.");
  if (file.size > 32 * 1024 * 1024)
    throw new Error("Choose an image smaller than 32 MB.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  try {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser could not process this image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (data) =>
        data ? resolve(data) : reject(new Error("Image conversion failed.")),
      "image/png",
    ),
  );
  const response = await fetch("/dev/upload", {
    method: "POST",
    headers: { "Content-Type": "image/png" },
    body: blob,
  });
  if (!response.ok)
    throw new Error(
      response.status === 401
        ? "Sign in again to upload an image."
        : "Upload failed. Try a smaller image.",
    );
  return {
    ...(await response.json()),
    alt: file.name.replace(/\.[^.]+$/, "").replaceAll(/[-_]/g, " "),
  };
}
