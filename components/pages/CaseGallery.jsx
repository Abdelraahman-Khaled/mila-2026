'use client';

import Img from '@/components/Img';
import { CdnPicture } from '@/components/CdnMedia';
import { useLightbox } from '@/components/Lightbox';

/** Social designs grid: the curated designs plus the CDN uploads, one list in the lightbox. */
export function SocialGrid({ short, social = [], media = [] }) {
  const open = useLightbox();
  const alt = short + ' · social design';
  const items = [...social.map((img) => ({ img, alt })), ...media.map((m) => ({ media: m, alt }))];
  return (
    <div className="socgrid">
      {items.map((it, i) => (
        <button
          key={it.img || it.media.id}
          type="button"
          className="frame zoomable rv"
          style={{ '--d': Math.min(i, 8) * 0.06 + 's' }}
          onClick={() => open(items, i)}
          aria-label={'Enlarge: ' + short + ' social design ' + (i + 1)}
        >
          {it.img ? (
            <Img name={it.img} alt={short + ' social design ' + (i + 1)} loading="lazy" sizes="(max-width: 860px) 50vw, 25vw" />
          ) : (
            <CdnPicture media={it.media} alt={short + ' social design ' + (i + 1)} sizes="(max-width: 860px) 50vw, 25vw" />
          )}
        </button>
      ))}
    </div>
  );
}

/** Client WhatsApp screenshot, zoomable. */
export function ProofShot({ short, proof }) {
  const open = useLightbox();
  const alt = 'WhatsApp message from ' + short + ', ' + proof.date;
  return (
    <button type="button" className="shot frame zoomable" onClick={() => open([{ img: proof.img, alt }], 0)} aria-label={'Enlarge: ' + alt}>
      <Img name={proof.img} alt={alt} loading="lazy" style={{ width: '100%', boxShadow: '0 30px 60px -30px rgba(0,0,0,.5)' }} />
    </button>
  );
}
