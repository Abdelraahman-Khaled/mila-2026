'use client';

import { useLayoutEffect, useRef } from 'react';
import Link from './Link';
import Img from './Img';
import { CONTACT } from '@/lib/data';
import { NAV } from '@/lib/routes';
import { reducedMotion } from '@/lib/motion';

export default function Header({ path, menu, setMenu }) {
  const nav = useRef(null);
  const marker = useRef(null);
  const lastX = useRef(null);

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
        <Link to="/" className="brand" label="Mila Knight, home">
          <Img name="logo-light" alt="Mila Knight" width="122" height="30" priority />
        </Link>
        <nav className="nav" aria-label="Main" ref={nav}>
          {NAV.map(([to, text]) => (
            <Link key={to} to={to} current={to}>
              {text}
            </Link>
          ))}
          <Link to="/contact" className="cta-nav" current="/contact">
            Contact
          </Link>
          <i className="marker" ref={marker} aria-hidden="true" />
        </nav>
        <button className="menu-btn" aria-expanded={menu} aria-controls="mnav" onClick={() => setMenu(!menu)}>
          {menu ? 'Close' : 'Menu'} <i aria-hidden="true" />
        </button>
      </header>
      <nav id="mnav" className={'mnav' + (menu ? ' open' : '')} aria-label="Mobile" aria-hidden={!menu} inert={!menu}>
        <Link to="/" current>
          Home
        </Link>
        {NAV.map(([to, text]) => (
          <Link key={to} to={to} current={to}>
            {text}
          </Link>
        ))}
        <Link to="/contact" current="/contact">
          Contact
        </Link>
        <p className="mono">
          {CONTACT.email}
          {' · '}
          {CONTACT.phone}
        </p>
      </nav>
    </>
  );
}
