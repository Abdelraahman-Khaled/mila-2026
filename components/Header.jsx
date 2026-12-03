'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Link from './Link';
import Img from './Img';
import WhatsApp from './WhatsApp';
import { useContent, useLang } from './lang';
import { tr } from '@/lib/i18n';
import { NAV } from '@/lib/routes';
import { reducedMotion } from '@/lib/motion';

export default function Header({ path, menu, setMenu }) {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT } = useContent();
  // Same page in the other language.
  const other = lang === 'ar' ? 'en' : 'ar';
  const switcher = (
    <Link to={path} hrefLang={other} className="lang-sw" label={t('النسخة العربية', 'English version')}>
      {lang === 'ar' ? 'EN' : 'عربي'}
    </Link>
  );
  const nav = useRef(null);
  const marker = useRef(null);
  const lastX = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const toggle = document.querySelector('.menu-btn');
    const links = [...document.querySelectorAll('#mnav a[href]')];
    links[0]?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenu(false);
        toggle?.focus();
      }
      if (e.key === 'Tab') {
        const items = [toggle, ...links].filter(Boolean);
        const index = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(index + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
      }
    };
    const onResize = () => { if (window.innerWidth > 860) setMenu(false); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menu, setMenu]);

  // The red marker hops (an L-shaped knight move) to the active nav item.
  useLayoutEffect(() => {
    const place = () => {
      const n = nav.current;
      const m = marker.current;
      if (!n || !m) return;
      const a = n.querySelector('a[aria-current="page"]:not(.cta-nav)');
      if (!a) {
        m.style.opacity = 0;
        lastX.current = null;
        return;
      }
      const x = a.offsetLeft + a.offsetWidth / 2 - 4;
      m.style.opacity = 1;
      if (lastX.current === null || reducedMotion() || !m.animate) {
        m.style.transform = `translate(${x}px,0)`;
      } else if (lastX.current !== x) {
        const from = lastX.current;
        m.animate(
          [
            { transform: `translate(${from}px,0)` },
            { transform: `translate(${from}px,-14px)`, offset: 0.3 },
            { transform: `translate(${x}px,-14px)`, offset: 0.75 },
            { transform: `translate(${x}px,0)` },
          ],
          { duration: 560, easing: 'cubic-bezier(.6,0,.3,1)' },
        );
        m.style.transform = `translate(${x}px,0)`;
      }
      lastX.current = x;
    };
    place();
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener('resize', place);
  }, [path]);

  return (
    <>
      <header className="top">
        <Link to="/" className="brand" label={t('Mila Knight, home', 'ميلا نايت، الرئيسية')}>
          <Img name="logo-light" alt="Mila Knight" width="122" height="30" priority />
        </Link>
        <nav className="nav" aria-label={t('Main', 'القائمة الرئيسية')} ref={nav}>
          {NAV.map(([to, en, ar]) => (
            <Link key={to} to={to} current={to}>
              {t(en, ar)}
            </Link>
          ))}
          {switcher}
          <Link to="/contact" className="cta-nav" current="/contact">
            {t('Contact', 'تواصل')}
          </Link>
          <i className="marker" ref={marker} aria-hidden="true" />
        </nav>
        <button className="menu-btn" aria-expanded={menu} aria-controls="mnav" onClick={() => setMenu(!menu)}>
          {menu ? t('Close', 'إغلاق') : t('Menu', 'القائمة')} <i aria-hidden="true" />
        </button>
        <WhatsApp variant="head" path={path} />
      </header>
      <nav id="mnav" className={'mnav' + (menu ? ' open' : '')} aria-label={t('Mobile', 'قائمة الجوال')} aria-hidden={!menu} inert={!menu} data-lenis-prevent>
        <Link to="/" current>
          {t('Home', 'الرئيسية')}
        </Link>
        {NAV.map(([to, en, ar]) => (
          <Link key={to} to={to} current={to}>
            {t(en, ar)}
          </Link>
        ))}
        <Link to="/contact" current="/contact">
          {t('Contact', 'تواصل')}
        </Link>
        {switcher}
        <p className="mono">
          {CONTACT.email}
          {' · '}
          <span dir="ltr">{CONTACT.phone}</span>
        </p>
      </nav>
    </>
  );
}
