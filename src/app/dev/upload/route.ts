import { isOwner } from "@/lib/editor-session";
import { siteUrl } from "@/lib/site";
import { storeImage } from "@/lib/editor-store";

export async function POST(request: Request) {
  if (!(await isOwner())) return new Response(null, { status: 401 });
  // Next can normalize a loopback hostname internally. The Host header retains the browser-facing address.
  const expectedOrigin =
    siteUrl ??
    new URL(request.url).protocol + "//" + request.headers.get("host");
  if (request.headers.get("origin") !== expectedOrigin)
    return new Response(null, { status: 403 });
  if (request.headers.get("content-type") !== "image/png")
    return new Response(null, { status: 415 });
  const limit = 12 * 1024 * 1024;
  if (Number(request.headers.get("content-length")) > limit)
    return new Response(null, { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let size = 0;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      return new Response(null, { status: 413 });
    }
    chunks.push(value);
  }
  try {
    return Response.json(storeImage(Buffer.concat(chunks)));
  } catch {
    return Response.json(
      { error: "Image could not be stored." },
      { status: 422 },
    );
  }
}
