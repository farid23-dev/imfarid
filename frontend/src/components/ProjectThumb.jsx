import {
  PROJECT_THUMB_HEIGHT,
  PROJECT_THUMB_WIDTH,
  getModernImageSources,
} from "../utils/imageSources";

const DEFAULT_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

/**
 * Project card thumbnail: modern formats, fixed intrinsic size (CLS), lazy by default.
 */
export default function ProjectThumb({
  src,
  alt = "",
  className = "",
  width = PROJECT_THUMB_WIDTH,
  height = PROJECT_THUMB_HEIGHT,
  loading = "lazy",
  fetchPriority,
  sizes = DEFAULT_SIZES,
}) {
  if (!src) return null;

  const { avif, webp, fallback } = getModernImageSources(src);
  const priority =
    fetchPriority || (loading === "eager" ? "high" : "auto");

  return (
    <picture className={className || undefined}>
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      {webp && <source type="image/webp" srcSet={webp} sizes={sizes} />}
      <img
        src={fallback}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        fetchPriority={priority}
        sizes={sizes}
      />
    </picture>
  );
}
