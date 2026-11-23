import { isOwner } from "@/lib/editor-session";
import { getImage } from "@/lib/editor-store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const image = getImage((await params).name, await isOwner());
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
