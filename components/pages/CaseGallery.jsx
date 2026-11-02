'use client';

import Img from '@/components/Img';
import { useLightbox } from '@/components/Lightbox';

/** Social designs grid; each opens the lightbox (with prev/next). */
export function SocialGrid({ short, social }) {
  const open = useLightbox();
  const items = social.map((img) => ({ img, alt: short + ' · social design' }));
  return (
    <div className="socgrid">
      {social.map((img, i) => (
        <button
          key={img}
          type="button"
          className="frame zoomable rv"
          style={{ '--d': i * 0.06 + 's' }}
          onClick={() => open(items, i)}
          aria-label={'Enlarge: ' + short + ' social design ' + (i + 1)}
        >
          <Img name={img} alt={short + ' social design ' + (i + 1)} loading="lazy" sizes="(max-width: 860px) 50vw, 25vw" />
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
