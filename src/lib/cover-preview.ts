export function coverPreview(src: string) {
  return src.startsWith("/portfolio-media/") ? src + "?preview=1" : src;
}
