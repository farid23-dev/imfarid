/** Intrinsic card ratio used across project grids (16:10). */
export const PROJECT_THUMB_WIDTH = 1600;
export const PROJECT_THUMB_HEIGHT = 1000;

const IMAGE_EXT = /\.(jpe?g|png|gif|bmp|tiff?|webp|avif)(\?|#|$)/i;
const WEBP_EXT = /\.webp(\?|#|$)/i;
const AVIF_EXT = /\.avif(\?|#|$)/i;

function swapExtension(url, nextExt) {
  return url.replace(/\.(jpe?g|png|gif|bmp|tiff?|webp|avif)(\?|#|$)/i, `.${nextExt}$2`);
}

function stripToBase(url) {
  return url.replace(/\.(jpe?g|png|gif|bmp|tiff?|webp|avif)(\?|#|$)/i, "$2");
}

/**
 * Build modern image candidates from a stored URL.
 * Only emit formats that are known to exist for this URL to avoid picture 404s
 * (browsers do not fall through sources after a failed fetch).
 */
export function getModernImageSources(src) {
  if (!src || typeof src !== "string") {
    return { avif: null, webp: null, fallback: "" };
  }

  const trimmed = src.trim();
  if (!trimmed) {
    return { avif: null, webp: null, fallback: "" };
  }

  // Same-origin public assets ship with WebP + AVIF companions.
  if (trimmed.startsWith("/") && IMAGE_EXT.test(trimmed)) {
    const suffix = trimmed.match(/(\?|#|$)/)?.[0] || "";
    const base = stripToBase(trimmed).replace(/(\?|#).*$/, "");
    return {
      avif: `${base}.avif${suffix}`,
      webp: `${base}.webp${suffix}`,
      fallback: WEBP_EXT.test(trimmed) || AVIF_EXT.test(trimmed)
        ? `${base}.webp${suffix}`
        : trimmed,
    };
  }

  if (AVIF_EXT.test(trimmed)) {
    return {
      avif: trimmed,
      webp: swapExtension(trimmed, "webp"),
      fallback: swapExtension(trimmed, "webp"),
    };
  }

  if (WEBP_EXT.test(trimmed)) {
    // Stored project thumbs are already WebP from the upload pipeline.
    // AVIF companions are generated for new uploads / via `npm run generate:avif`,
    // but we only advertise AVIF for same-origin public assets above to avoid
    // picture 404s when a companion is missing.
    return {
      avif: null,
      webp: trimmed,
      fallback: trimmed,
    };
  }

  return { avif: null, webp: null, fallback: trimmed };
}
