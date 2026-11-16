/**
 * Renders media served from the CDN (shaped by lib/work/queries.js).
 * Files are already compressed into AVIF/WebP ladders, so this is a plain
 * <picture> with srcSet rather than next/image.
 */

const blurStyle = (m) =>
  m.blur ? { backgroundImage: `url(${m.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined;

export function CdnPicture({ media: m, sizes = '100vw', loading = 'lazy', alt, className, style }) {
  if (!m) return null;
  // Video used as an image (e.g. a cover) -> its poster.
  if (m.kind === 'video') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={className}
        src={m.poster}
        alt={alt ?? m.alt}
        width={m.width}
        height={m.height}
        loading={loading}
        decoding="async"
        style={{ ...blurStyle(m), ...style }}
      />
    );
  }
  return (
    <picture className={className}>
      {m.sources?.map((s) => (
        <source key={s.type} type={s.type} srcSet={s.srcSet} sizes={sizes} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={m.src}
        alt={alt ?? m.alt}
        width={m.width}
        height={m.height}
        loading={loading}
        decoding="async"
        style={{ ...blurStyle(m), ...style }}
      />
    </picture>
  );
}
