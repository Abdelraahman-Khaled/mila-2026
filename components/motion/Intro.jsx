'use client';

import { useEffect, useRef, useState } from 'react';
import Img from '@/components/Img';
import { useLang } from '@/components/lang';
import { INTRO_KEY } from '@/lib/intro.mjs';

/** Loader: logo + 000→100 counter, then wipes up and away. Once per session. */
export default function Intro() {
  const lang = useLang();
  const [done, setDone] = useState(false);
  const ref = useRef(null);
  const counter = useRef(null);

  useEffect(() => {
    if (document.documentElement.getAttribute('data-intro') === 'done') {
      setDone(true);
      return;
    }
    const t0 = performance.now();
    const dur = 1100;
    let raf = 0;
    const finish = () => {
      setDone(true);
      document.documentElement.setAttribute('data-intro', 'done');
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {}
    };
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      // Written straight to the DOM: no React re-render per frame.
      if (counter.current) counter.current.textContent = String(Math.round((1 - Math.pow(1 - k, 2)) * 100)).padStart(3, '0');
      if (k < 1) {
        raf = requestAnimationFrame(step);
        return;
      }
      const anim = ref.current?.animate?.(
        [
          { transform: 'translate(0,0)' },
          { transform: 'translate(0,-100%)', offset: 0.6 },
          { transform: 'translate(-100%,-100%)' },
        ],
        { duration: 900, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' },
      );
      if (anim) anim.onfinish = finish;
      else finish();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <Img name="logo-light" alt={lang === 'ar' ? 'ميلا نايت' : 'Mila Knight'} priority />
      <span className="intro-n" ref={counter}>
        000
      </span>
      <span className="intro-t">{lang === 'ar' ? 'تسويق. بعقلية بزنس.' : 'Marketing. With A Business Mind.'}</span>
    </div>
  );
}
