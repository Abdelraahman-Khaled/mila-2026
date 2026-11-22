'use client';

import Link from './Link';
import Tagline from './Tagline';
import Marquee from './motion/Marquee';
import Icon from '@/components/Icon';
import { useContent, useT } from './lang';

export default function FinalCta() {
  const t = useT();
  const { CONTACT } = useContent();
  const move = t("Let's make your move", 'خلّنا نلعب نقلتك');
  return (
    <section className="env-red fin-wrap" aria-labelledby="h-fin">
      <Marquee className="huge fin-mq" items={[move, move]} speed={30} sep="spark" />
      <div className="wrap fin">
        <div>
          <p className="mono" style={{ marginBottom: 22 }}>
            {t('Your move', 'دورك')}
          </p>
          <h2 id="h-fin" className="d1">
            {t('Bring us ', 'جيب لنا ')}
            <em>{t('the problem.', 'المشكلة.')}</em>
          </h2>
          <div className="lines">
            <a href={'mailto:' + CONTACT.email} data-cursor={t('Email', 'إيميل')}>
              {CONTACT.email}
            </a>
            <a href={'tel:' + CONTACT.tel} data-cursor={t('Call', 'اتصل')} dir="ltr">
              {CONTACT.phone}
            </a>
          </div>
        </div>
        <div className="fin-foot">
          <Link to="/contact" className="btn">
            {t('Write a brief in 30 seconds ', 'اكتب طلبك في 30 ثانية ')}
            <span className="arr"><Icon name="ne" /></span>
          </Link>
          <Tagline />
        </div>
      </div>
    </section>
  );
}
