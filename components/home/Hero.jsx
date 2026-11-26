'use client';

import Img from '@/components/Img';
import Link from '@/components/Link';
import Marquee from '@/components/motion/Marquee';
import Rotator from '@/components/motion/Rotator';
import SplitText from '@/components/motion/SplitText';
import useParallax from '@/components/motion/useParallax';
import { useContent, useT } from '@/components/lang';
import { scrollToTarget } from '@/lib/scroll';
import Icon from '@/components/Icon';

export default function Hero() {
  const ref = useParallax();
  const t = useT();
  const { TICKER } = useContent();
  const words = t(
    ['SEO', 'Paid campaigns', 'Websites', 'Branding', 'Social media', 'Video'],
    ['السيو', 'الحملات المدفوعة', 'المواقع', 'الهوية البصرية', 'السوشيال ميديا', 'الفيديو'],
  );
  return (
    <section className="hk env-ink" ref={ref} aria-labelledby="h-hero">
      <div className="hk-streak" aria-hidden="true">
        <Img name="red-abstract" alt={t('Red abstract light streak', 'خط ضوء أحمر تجريدي')} priority sizes="100vw" />
      </div>
      <div className="hk-glow" aria-hidden="true" />
      <div className="hk-knight" aria-hidden="true">
        <Img name="knight-photo" alt={t('The Mila Knight chess knight', 'حصان الشطرنج الخاص بميلا نايت')} priority sizes="(max-width: 860px) 100vw, min(62vw, 980px)" />
      </div>
      <svg className="hk-l" viewBox="0 0 300 200" aria-hidden="true">
        <path d="M8 8 V150 H290" />
        <circle cx="290" cy="150" r="6" />
      </svg>
      <div className="wrap hk-copy">
        <p className="mono hx-eye">{t('Marketing agency · KSA · UAE · UK', 'وكالة تسويق · السعودية · الإمارات · بريطانيا')}</p>
        <SplitText as="h1" className="hk-title" text={t('Make the move\nthey never\nsaw coming.', 'اسبقهم \nبنقلة ما\nتوقعوها.')} accent={[2]} />
        <p className="hx-sub">
          {t("We're a marketing agency with a business mind. ", 'وكالة تسويق بعقلية بزنس. ')}
          <Rotator words={words} />
          {t(' built to move your numbers, not just your followers.', ' تحرّك أرقامك، مو بس متابعينك.')}
        </p>
        <div className="hx-ctas">
          <Link to="/work" className="btn" data-cursor={t('View', 'شوف')}>
            {t('See our work ', 'شوف أعمالنا ')}
            <span className="arr"><Icon name="ne" /></span>
          </Link>
          <a
            href="#plan"
            className="tlink magnet"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(document.getElementById('plan'));
            }}
          >
            {t('Get your free game plan ', 'خذ خطتك التسويقية المجانية ')}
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
