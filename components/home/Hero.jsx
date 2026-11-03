'use client';

import Img from '@/components/Img';
import Link from '@/components/Link';
import Marquee from '@/components/motion/Marquee';
import Rotator from '@/components/motion/Rotator';
import SplitText from '@/components/motion/SplitText';
import useParallax from '@/components/motion/useParallax';
import { TICKER } from '@/lib/data';
import { reducedMotion } from '@/lib/motion';
import Icon from '@/components/Icon';

const WORDS = ['SEO', 'Paid campaigns', 'Websites', 'Branding', 'Social media', 'Video'];

export default function Hero() {
  const ref = useParallax();
  return (
    <section className="hk env-ink" ref={ref} aria-labelledby="h-hero">
      <div className="hk-streak" aria-hidden="true">
        <Img name="red-abstract" alt="" priority sizes="100vw" />
      </div>
      <div className="hk-glow" aria-hidden="true" />
      <div className="hk-knight" aria-hidden="true">
        <Img name="knight-photo" alt="" priority sizes="(max-width: 860px) 100vw, min(62vw, 980px)" />
      </div>
      <svg className="hk-l" viewBox="0 0 300 200" aria-hidden="true">
        <path d="M8 8 V150 H290" />
        <circle cx="290" cy="150" r="6" />
      </svg>
      <div className="wrap hk-copy">
        <p className="mono hx-eye">Marketing agency · KSA · UAE · UK</p>
        <SplitText as="h1" className="hk-title" text={'Make the move\nthey never\nsaw coming.'} accent={[2]} />
        <p className="hx-sub">
          {"We're a marketing agency with a business mind. "}
          <Rotator words={WORDS} />
          {' built to move your numbers, not just your followers.'}
        </p>
        <div className="hx-ctas">
          <Link to="/work" className="btn" data-cursor="View">
            {'See our work '}
            <span className="arr"><Icon name="ne" /></span>
          </Link>
          <a
            href="#plan"
            className="tlink magnet"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('plan')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
            }}
          >
            {'Get your free game plan '}
            <span className="arr"><Icon name="down" /></span>
          </a>
        </div>
      </div>
      <div className="hx-ticker">
        <Marquee items={TICKER} speed={46} sep="dot" />
      </div>
    </section>
  );
}
