'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Link from '@/components/Link';
import Stage from '@/components/mockups/Stage';
import Icon from '@/components/Icon';
import { CdnPicture } from '@/components/CdnMedia';
import Img from '@/components/Img';
import { BANNER, LAPTOP } from '@/lib/assets';
import { useContent, useHref, useLang } from '@/components/lang';
import { categoryName, plural, splitLocale, tr } from '@/lib/i18n';

const sectorFrom = (pathname, sectors) => {
  const [, work, sector, id] = splitLocale(pathname || '/').path.split('/');
  return work === 'work' && sector === 'sector' && sectors.find((s) => s.id === id) ? id : 'all';
};

/** "12 designs · 3 videos" for a database project card. */
export const mediaCounts = (lang, counts) =>
  [
    counts.images && plural(lang, counts.images, ['design', 'designs'], ['تصميم واحد', 'تصميمان', 'تصاميم', 'تصميمًا']),
    counts.videos && plural(lang, counts.videos, ['video', 'videos'], ['فيديو واحد', 'فيديوهان', 'فيديوهات', 'فيديو']),
  ]
    .filter(Boolean)
    .join(' · ');

/**
 * Portfolio with a sector filter. Changing the sector updates the URL with
 * history.pushState (no navigation), so back/forward still work — same as the
 * original "silent" hash update.
 */
export default function WorkIndex({ extra = [] }) {
  const lang = useLang();
  const t = tr(lang);
  const href = useHref();
  const { PROJECTS, SECTORS, SLOTS, getSector } = useContent();
  const sector = sectorFrom(usePathname(), SECTORS);
  const games = useMemo(() => PROJECTS.filter((p) => sector === 'all' || p.sector === sector), [PROJECTS, sector]);
  // Projects that live only in the database (portfolio media, no written case study).
  const more = useMemo(() => extra.filter((p) => sector === 'all' || p.sector === sector), [extra, sector]);
  const total = games.length + more.length;
  const setSector = (id) => window.history.pushState(null, '', href(id === 'all' ? '/work' : '/work/sector/' + id));
  const open = (
    <span className="mono" style={{ color: 'var(--red-text)' }}>
      {t('Open', 'افتح')} <Icon name="ne" />
    </span>
  );

  return (
    <>
      <section className="env-paper">
        <div className="wrap phead">
          <p className="mono">
            {t('Work · ', 'أعمالنا · ')}
            {sector === 'all' ? t('All sectors', 'كل القطاعات') : getSector(sector).name}
          </p>
          <h1 className="d1">
            {sector === 'all' ? (
              <>
                {t('Games', 'ألعاب')}
                <br />
                <em>{t("we've won.", 'كسبناها.')}</em>
              </>
            ) : (
              getSector(sector).name
            )}
          </h1>
        </div>
        <div className="wrap" style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
          <div className="filters" role="group" aria-label={t('Filter by sector', 'تصفية حسب القطاع')}>
            <span className="lab mono">{t('Sector', 'القطاع')}</span>
            <button aria-pressed={sector === 'all'} onClick={() => setSector('all')}>
              {t('All work', 'كل الأعمال')}
            </button>
            {SECTORS.map((s) => (
              <button key={s.id} aria-pressed={sector === s.id} onClick={() => setSector(s.id)}>
                {s.name}
              </button>
            ))}
          </div>
          <p className="count mono" aria-live="polite">
            {plural(lang, total, ['game', 'games'], ['لعبة واحدة', 'لعبتان', 'ألعاب', 'لعبة'])}
          </p>
          {total ? (
            <div className="ggrid" style={{ marginTop: 10 }}>
              {games.map((p, i) => (
                <Link key={p.slug + sector} to={'/work/' + p.slug} className="gcard" style={{ animationDelay: i * 0.06 + 's' }}>
                  {/* Card image: campaign banner, else the laptop/phone stage. */}
                  {BANNER[p.slug] ? (
                    <CoverPic render={(sizes) => <picture><Img name={BANNER[p.slug]} alt={p.short} loading="lazy" sizes={sizes} /></picture>} />
                  ) : (
                    <div className="gimg">
                      <Stage p={p} small />
                    </div>
                  )}
                  <div className="gt">
                    <div>
                      <p className="mono mute" style={{ marginBottom: 8 }}>
                        {t('Game ', 'اللعبة ')}
                        {String(PROJECTS.indexOf(p) + 1).padStart(2, '0')}
                        {' · '}
                        {getSector(p.sector).name}
                      </p>
                      <h3>{p.short}</h3>
                    </div>
                    {open}
                    <p className="gres">
                      {p.big ? (
                        <>
                          <b>{p.big}</b> {p.result}
                        </>
                      ) : (
                        p.result
                      )}
                    </p>
                  </div>
                </Link>
              ))}
              {more.map((p, i) => (
                <Link
                  key={p.slug + sector}
                  to={'/work/' + p.slug}
                  className="gcard"
                  style={{ animationDelay: (games.length + i) * 0.06 + 's' }}
                >
                  {/* Card image: campaign banner, else laptop mockup, else the cover. */}
                  {BANNER[p.slug] || !LAPTOP[p.slug] ? (
                    <CoverPic
                      render={(sizes) =>
                        BANNER[p.slug] ? (
                          <picture>
                            <Img name={BANNER[p.slug]} alt={(lang === 'ar' && p.nameAr) || p.name} loading="lazy" sizes={sizes} />
                          </picture>
                        ) : (
                          <CdnPicture media={p.cover} alt={(lang === 'ar' && p.nameAr) || p.name} sizes={sizes} />
                        )
                      }
                    />
                  ) : (
                    <div className="gimg">
                      <Stage p={{ slug: p.slug, short: (lang === 'ar' && p.nameAr) || p.name }} small />
                    </div>
                  )}
                  <div className="gt">
                    <div>
                      <p className="mono mute" style={{ marginBottom: 8 }}>
                        {getSector(p.sector)?.name || categoryName(lang, p.category)}
                      </p>
                      <h3>{(lang === 'ar' && p.nameAr) || p.name}</h3>
                    </div>
                    {open}
                    <p className="gres">{(lang !== 'ar' && p.summary) || mediaCounts(lang, p.counts)}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty">
              <p className="d3">{t('No project in this sector yet.', 'لا توجد مشاريع في هذا القطاع بعد.')}</p>
              <p style={{ marginTop: 20 }}>
                <button className="tlink" onClick={() => setSector('all')}>
                  {t('Show all sectors', 'اعرض كل القطاعات')}
                </button>
              </p>
            </div>
          )}
        </div>
      </section>
      {!extra.length && (
        <section className="sec env-paper2" id="reserved" aria-labelledby="h-res">
          <div className="wrap">
            <header className="shead">
              <p className="mono">{t('Beyond healthcare', 'خارج القطاع الصحي')}</p>
              <h2 id="h-res" className="d2">
                {t('Room for the rest of the portfolio.', 'مساحة لبقية أعمالنا.')}
              </h2>
            </header>
            <div className="ggrid slots">
              {SLOTS.map((s) => (
                <div key={s.id} className="gslot">
                  <div>
                    <p className="mono">{t('Coming soon', 'قريبًا')}</p>
                    <p className="d3" style={{ marginTop: 10 }}>
                      {t('Next board', 'الرقعة القادمة')}
                    </p>
                    <p style={{ marginTop: 8 }}>{s.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** Banner/cover card image. The board behind it is a blurred copy, so it takes the image's colours. */
function CoverPic({ render }) {
  return (
    <div className="gimg gcover">
      <div className="gc-bg" aria-hidden="true">
        {render('20vw')}
      </div>
      {render('(max-width: 860px) 100vw, 50vw')}
    </div>
  );
}
