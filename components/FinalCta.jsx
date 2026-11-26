'use client';

import { usePathname } from 'next/navigation';
import Tagline from './Tagline';
import Marquee from './motion/Marquee';
import Icon from '@/components/Icon';
import { useContent, useLang, useT } from './lang';
import { splitLocale } from '@/lib/i18n';
import { waHref, waMessage } from '@/lib/whatsapp';

export default function FinalCta() {
  const t = useT();
  const lang = useLang();
  const { CONTACT } = useContent();
  const { path } = splitLocale(usePathname() || '/');
  const waNow = waHref(CONTACT.tel, waMessage(path, lang));
  const waCall = waHref(CONTACT.tel, t("Hi Mila Knight, I'd like to book a 15-minute call.", 'مرحبًا ميلا نايت، حاب أحجز مكالمة 15 دقيقة.'));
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
          <div className="fin-ctas">
            <a className="btn" href={waNow} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" />
              {t('WhatsApp us now', 'واتساب الآن')}
            </a>
            <a className="tlink" href={waCall} target="_blank" rel="noopener noreferrer">
              {t('Book a 15-minute call ', 'احجز مكالمة 15 دقيقة ')}
              <span className="arr"><Icon name="ne" /></span>
            </a>
          </div>
          <Tagline />
        </div>
      </div>
    </section>
  );
}
