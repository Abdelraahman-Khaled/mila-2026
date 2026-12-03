'use client';

import Img from '@/components/Img';
import { CdnPicture } from '@/components/CdnMedia';
import { useLightbox } from '@/components/Lightbox';
import { asset } from '@/lib/assets';
import { useT } from '@/components/lang';

// Width / height of a design.
const ratio = (it) => {
  const d = it.img ? asset(it.img) : it.media;
  return d?.width && d?.height ? d.width / d.height : 0.8;
};

/** Social designs grid: the curated designs plus the CDN uploads, one list in the lightbox.
 *  Every tile has the same width and height: the most common design shape (median),
 *  so designs of that shape show whole and the odd ones lose only a sliver (lightbox shows them in full). */
export function SocialGrid({ short, social = [], media = [] }) {
  const open = useLightbox();
  const t = useT();
  const alt = short + t(' · social design', ' · تصميم سوشيال');
  const items = [...social.map((img) => ({ img, alt })), ...media.map((m) => ({ media: m, alt }))];
  const ratios = items.map(ratio).sort((a, b) => a - b);
  const ar = ratios.length ? +ratios[Math.floor((ratios.length - 1) / 2)].toFixed(4) : 0.8;
  return (
    <div className="socgrid" style={{ '--ar': ar }}>
      {items.map((it, i) => (
        <button
          key={it.img || it.media.id}
          type="button"
          className="frame zoomable rv"
          style={{ '--d': Math.min(i, 8) * 0.06 + 's' }}
          onClick={(e) => open(items, i, e.currentTarget)}
          aria-label={t('Enlarge: ', 'تكبير: ') + short + t(' social design ', ' تصميم سوشيال ') + (i + 1)}
        >
          {it.img ? (
            <Img name={it.img} alt={short + t(' social design ', ' تصميم سوشيال ') + (i + 1)} loading="lazy" sizes="(max-width: 860px) 50vw, 25vw" />
          ) : (
            <CdnPicture media={it.media} alt={short + t(' social design ', ' تصميم سوشيال ') + (i + 1)} sizes="(max-width: 860px) 50vw, 25vw" />
          )}
        </button>
      ))}
    </div>
  );
}

/** Client WhatsApp screenshot, zoomable. */
export function ProofShot({ short, proof }) {
  const open = useLightbox();
  const t = useT();
  const alt = t('WhatsApp message from ' + short + ', ' + proof.date, 'رسالة واتساب من ' + short + '، ' + proof.date);
  return (
    <button type="button" className="shot frame zoomable" onClick={(e) => open([{ img: proof.img, alt }], 0, e.currentTarget)} aria-label={t('Enlarge: ', 'تكبير: ') + alt}>
      <Img name={proof.img} alt={alt} loading="lazy" style={{ width: '100%', boxShadow: '0 30px 60px -30px rgba(0,0,0,.5)' }} />
    </button>
  );
}
