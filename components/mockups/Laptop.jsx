'use client';

import Img from '@/components/Img';
import { useLightbox } from '@/components/Lightbox';
import { useT } from '@/components/lang';

const SIZES = '(max-width: 860px) 100vw, 1000px';

/**
 * Website in a laptop. `mockup` is an asset key for a finished laptop render
 * (frame included); without one, the screenshot `w.img` goes in the CSS frame.
 */
export default function Laptop({ w, mockup, alt, zoom }) {
  const open = useLightbox();
  const t = useT();
  if (mockup) {
    const img = <Img name={mockup} alt={alt} loading="lazy" sizes={SIZES} />;
    return (
      <div className="laptop lap-mock">
        {zoom ? (
          <button
            type="button"
            className="zoomable lap-btn"
            onClick={(e) => open([{ img: mockup, alt }], 0, e.currentTarget)}
            aria-label={t('Enlarge: ', 'تكبير: ') + alt}
          >
            {img}
          </button>
        ) : (
          img
        )}
      </div>
    );
  }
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
          onClick={(e) => open([{ img: w.img, alt }], 0, e.currentTarget)}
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
