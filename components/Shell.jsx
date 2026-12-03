'use client';

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { NavContext } from './nav';
import Header from './Header';
import WhatsApp from './WhatsApp';
import BackToTop from './BackToTop';
import LightboxProvider from './Lightbox';
import MotionLayer from './motion/MotionLayer';
import Intro from './motion/Intro';
import RevealManager from './motion/RevealManager';
import { describeRoute } from '@/lib/routes';
import { localize, splitLocale } from '@/lib/i18n';
import { LangContext } from './lang';
import { reducedMotion } from '@/lib/motion';
import { lockScroll, scrollToTarget } from '@/lib/scroll';
import SmoothScroll from './motion/SmoothScroll';

const WIPE_FRAMES = [
  { transform: 'translate(0, 101%)' },
  { transform: 'translate(0, 0)', offset: 0.42 },
  { transform: 'translate(0, 0)', offset: 0.56 },
  { transform: 'translate(-101%, 0)' },
];
const WIPE_MS = 780;
const SWAP_AT = 360; // page swaps while the wipe fully covers the screen
const HOLD_AT = Math.round(WIPE_MS * 0.56) - 8; // pause here if the next page isn't ready yet

const scrollTop = (smooth) => scrollToTarget(0, { smooth });

export default function Shell({ children, footer }) {
  const fullPath = usePathname() || '/';
  // /ar/work -> lang 'ar', pathname '/work'. Components compare and build links on the unprefixed path.
  const { lang, path: pathname } = splitLocale(fullPath);
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const wipe = useRef(null);
  const wipeLabel = useRef(null);
  const busy = useRef(false);
  const pending = useRef(null); // { anim, to } while a wiped navigation is in flight
  const prevKey = useRef(null);
  const route = describeRoute(pathname, lang);

  // Old hash URLs (#/work/dr-alsaigh) from the single-file version still work.
  useEffect(() => {
    const h = window.location.hash;
    if (h.startsWith('#/')) router.replace(localize(h.slice(1).split('?')[0] || '/', lang));
  }, [router, lang]);

  // On every path change: reset scroll when the page (not just a filter) changed,
  // keep title/description in sync (also for history.pushState filter URLs),
  // close the mobile menu and release a held wipe.
  useLayoutEffect(() => {
    if (prevKey.current !== null && prevKey.current !== route.key) scrollTop(false);
    prevKey.current = route.key;
    if (route.title) document.title = route.title;
    if (route.desc) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', route.desc);
    }
    setMenu(false);
    const p = pending.current;
    if (p) {
      pending.current = null;
      if (p.anim.playState === 'paused') p.anim.play();
    }
  }, [pathname, lang, route.key, route.title, route.desc]);

  // The mobile menu covers the page: don't let the wheel scroll what's behind it.
  useEffect(() => (menu ? lockScroll() : undefined), [menu]);

  const go = useCallback(
    (target, opts = {}) => {
      // Unprefixed paths get the current language; opts.raw keeps an href as given (language switcher).
      const to = opts.raw ? target : localize(target, lang);
      if (to === window.location.pathname) {
        scrollTop(true);
        setMenu(false);
        return;
      }
      const el = wipe.current;
      if (opts.silent || reducedMotion() || !el?.animate || busy.current) {
        router.push(to, { scroll: false });
        return;
      }
      busy.current = true;
      el.style.visibility = 'visible';
      router.prefetch(to);
      const dest = splitLocale(to);
      wipeLabel.current.textContent = describeRoute(dest.path, dest.lang).label;
      const anim = el.animate(WIPE_FRAMES, { duration: WIPE_MS, easing: 'cubic-bezier(.65,0,.35,1)' });
      const entry = { anim, to };
      pending.current = entry;
      setTimeout(() => router.push(to, { scroll: false }), SWAP_AT);
      // If the new page hasn't rendered by the time the wipe would uncover it, hold.
      setTimeout(() => {
        if (pending.current === entry) {
          anim.pause();
          setTimeout(() => {
            if (pending.current === entry) {
              pending.current = null;
              anim.play();
            }
          }, 4000);
        }
      }, HOLD_AT);
      anim.onfinish = () => {
        busy.current = false;
        el.style.visibility = 'hidden';
      };
    },
    [router, lang],
  );

  const nav = useMemo(() => ({ path: pathname, lang, go }), [pathname, lang, go]);

  return (
    <LangContext.Provider value={lang}>
    <NavContext.Provider value={nav}>
      <LightboxProvider>
        <a
          className="skip"
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('main')?.focus();
          }}
        >
          {lang === 'ar' ? 'انتقل إلى المحتوى' : 'Skip to content'}
        </a>
        <Header path={pathname} menu={menu} setMenu={setMenu} />
        <main key={route.key} id="main" tabIndex={-1} className="page-in">
          <Suspense>{children}</Suspense>
        </main>
        <Suspense>{footer}</Suspense>
        <WhatsApp path={pathname} hidden={menu} />
        <BackToTop path={pathname} hidden={menu} />
        <div className="wipe" ref={wipe} aria-hidden="true">
          <span ref={wipeLabel} />
        </div>
        <SmoothScroll />
        <MotionLayer />
        <Intro />
        <RevealManager />
      </LightboxProvider>
    </NavContext.Provider>
    </LangContext.Provider>
  );
}
