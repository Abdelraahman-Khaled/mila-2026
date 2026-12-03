'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { lockScroll } from '@/lib/scroll';
import Img from './Img';
import { CdnPicture } from './CdnMedia';
import Icon from './Icon';
import { useLang } from './lang';

const LightboxContext = createContext(() => {});

/** open(items: ({img, alt} | {media, alt})[], index) — `media` is a CDN image from lib/work/queries */
export const useLightbox = () => useContext(LightboxContext);

export default function LightboxProvider({ children }) {
  const dialog = useRef(null);
  const [state, setState] = useState({ items: [], i: 0 });
  const ar = useLang() === 'ar';

  const unlock = useRef(null);
  const returnFocus = useRef(null);
  const open = useCallback((items, i, trigger) => {
    setState({ items, i });
    const d = dialog.current;
    if (!d || d.open) return;
    returnFocus.current = trigger || document.activeElement;
    d.showModal();
    // Keep the wheel from scrolling the page behind the viewer.
    unlock.current = lockScroll();
  }, []);
  const onClose = () => {
    unlock.current?.();
    unlock.current = null;
    if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
    returnFocus.current = null;
  };
  useEffect(() => () => unlock.current?.(), []);
  const step = (d) => setState((s) => ({ ...s, i: (s.i + d + s.items.length) % s.items.length }));
  const cur = state.items[state.i];

  return (
    <LightboxContext.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className="lb"
        aria-label={ar ? 'عارض الصور' : 'Image viewer'}
        onClose={onClose}
        data-lenis-prevent
        onKeyDown={(e) => {
          // In RTL the next image is to the left.
          if (e.key === 'ArrowRight') step(ar ? -1 : 1);
          if (e.key === 'ArrowLeft') step(ar ? 1 : -1);
        }}
        onClick={(e) => {
          if (e.target === dialog.current || e.target.tagName === 'FIGURE') dialog.current.close();
        }}
      >
        <button className="x" onClick={() => dialog.current.close()} aria-label={ar ? 'إغلاق' : 'Close'}>
          <Icon name="close" />
        </button>
        {state.items.length > 1 && (
          <button className="pv" onClick={() => step(-1)} aria-label={ar ? 'الصورة السابقة' : 'Previous image'}>
            <Icon name="left" />
          </button>
        )}
        {state.items.length > 1 && (
          <button className="nx" onClick={() => step(1)} aria-label={ar ? 'الصورة التالية' : 'Next image'}>
            <Icon name="right" />
          </button>
        )}
        <figure>
          {cur &&
            (cur.media ? (
              <CdnPicture key={cur.media.id} media={cur.media} alt={cur.alt} loading="eager" sizes="100vw" />
            ) : (
              <Img key={cur.img} name={cur.img} alt={cur.alt} />
            ))}
          {cur && (
            <figcaption className="mono">
              {cur.alt}
              {state.items.length > 1 ? `  ·  ${state.i + 1} / ${state.items.length}` : ''}
            </figcaption>
          )}
        </figure>
      </dialog>
    </LightboxContext.Provider>
  );
}
