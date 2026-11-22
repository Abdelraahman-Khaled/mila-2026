'use client';

import FinalCta from '@/components/FinalCta';
import ServicesGame from '@/components/chess/ServicesGame';
import { useContent, useLang } from '@/components/lang';
import { plural, tr } from '@/lib/i18n';

export default function ServicesPage({ problem }) {
  const lang = useLang();
  const t = tr(lang);
  const { SERVICES } = useContent();
  return (
    <>
      <section className="env-ink">
        <div className="wrap phead">
          <p className="mono">{t('Services', 'خدماتنا')}</p>
          <h1 className="d1">
            {t('Your problem is', 'مشكلتك هي')}
            <br />
            <em>{t('the opponent.', 'الخصم.')}</em>
          </h1>
          <p className="lede mute">
            {t(
              "Take a piece. The knight shows you the services we'd play, and where we've played them.",
              'خذ قطعة. والحصان يوريك الخدمات اللي نلعبها، ووين لعبناها قبل.',
            )}
          </p>
        </div>
      </section>
      <section className="env-deep sec" style={{ paddingTop: 'clamp(56px,7vw,100px)' }}>
        <div className="wrap">
          <ServicesGame initial={problem} />
        </div>
      </section>
      <section className="sec env-paper">
        <div className="wrap">
          <header className="shead">
            <p className="mono">
              {t(`All ${SERVICES.length} services`, `كل خدماتنا (${plural('ar', SERVICES.length, [], ['خدمة واحدة', 'خدمتان', 'خدمات', 'خدمة'])})`)}
            </p>
            <h2 className="d2 rv">{t('What we deliver.', 'وش نقدّم.')}</h2>
          </header>
          <div className="svlist">
            {SERVICES.map((s) => (
              <div key={s.id} className="svrow rv">
                <h3>{s.name}</h3>
                <p style={{ fontSize: 18 }}>{s.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
