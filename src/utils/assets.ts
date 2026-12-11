/**
 * Public files are served from the Vite base path. Use this for every local
 * image, video, audio file or caption file so GitHub Pages project sites
 * (which live under /repo-name/) work too.
 */
export function assetUrl(src: string): string {
  if (!src) return src;

  // Leave absolute remote URLs, data URIs and blob URLs untouched.
  if (
    /^(?:[a-z]+:)?\/\//i.test(src) ||
    src.startsWith("data:") ||
    src.startsWith("blob:")
  ) {
    return src;
  }

  const base = import.meta.env.BASE_URL || "/";
  const cleanSrc = src.startsWith("/") ? src.slice(1) : src;
  return `${base}${cleanSrc}`;
}

export function isRemoteUrl(src: string): boolean {
  return /^(?:[a-z]+:)?\/\//i.test(src) || src.startsWith("data:") || src.startsWith("blob:");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}
