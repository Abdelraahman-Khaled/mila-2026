'use client';

import Img from '@/components/Img';
import { useLightbox } from '@/components/Lightbox';
import { useT } from '@/components/lang';

const SIZES = '(max-width: 860px) 100vw, 1000px';

export default function Laptop({ w, alt, zoom }) {
  const open = useLightbox();
  const t = useT();
  const screen = (
    <div className="lap-screen">
      <div className="lap-url mono" aria-hidden="true">
        <i />
        <span dir="ltr">{w.url}</span>
      </div>
      <Img name={w.img} alt={alt} loading="lazy" sizes={SIZES} />
    </div>
  );
  return (
    <div className="laptop">
      {zoom ? (
        <button
          type="button"
          className="zoomable lap-btn"
          onClick={() => open([{ img: w.img, alt }], 0)}
          aria-label={t('Enlarge: ', 'تكبير: ') + alt}
        >
          {screen}
        </button>
      ) : (
        screen
      )}
      <div className="lap-base" aria-hidden="true" />
    </div>
  );
}
