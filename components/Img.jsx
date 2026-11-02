import { getImageProps } from 'next/image';
import { asset } from '@/lib/assets';

/**
 * Optimised <img> for an asset key.
 *
 * Uses the Next.js image optimiser (AVIF/WebP, responsive srcset, long cache)
 * but renders a plain <img> with no width/height/style attributes, so every
 * rule in globals.css sizes it exactly as it sized the original markup.
 *
 * - `sizes`    pass for large images so phones download a smaller file
 * - `priority` for above-the-fold images (eager + high fetch priority)
 * - `loading`  defaults to eager, matching the original; pass "lazy" where it was lazy
 */
export default function Img({ name, alt = '', sizes, priority = false, loading = 'eager', quality, ...rest }) {
  const a = asset(name);
  if (!a) return null;
  const { props } = getImageProps({
    src: a.src,
    width: a.width,
    height: a.height,
    alt,
    sizes,
    quality,
    loading: priority ? 'eager' : loading,
    fetchPriority: priority ? 'high' : undefined,
  });
  // eslint-disable-next-line no-unused-vars
  const { width, height, style, ...img } = props;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...img} {...rest} />;
}
