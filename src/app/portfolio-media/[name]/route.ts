import { isOwner } from "@/lib/editor-session";
import { coverThumbnail, getImage } from "@/lib/editor-store";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const image = getImage(name, await isOwner());
  if (!image) return new Response(null, { status: 404 });
  const preview = new URL(request.url).searchParams.get("preview") === "1";
  const bytes = preview ? await coverThumbnail(name, image) : image;
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": preview ? "image/webp" : "image/png",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
