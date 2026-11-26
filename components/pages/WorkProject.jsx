'use client';

import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { CdnPicture } from '@/components/CdnMedia';
import WorkGallery from './WorkGallery';
import Laptop from '@/components/mockups/Laptop';
import Img from '@/components/Img';
import { BANNER, LAPTOP } from '@/lib/assets';
import { useContent, useLang } from '@/components/lang';
import { categoryName, tr } from '@/lib/i18n';
import { mediaCounts } from './WorkIndex';

/** Project page for work that lives only in the database (no written case study). */
export default function WorkProject({ project: p, next }) {
  const lang = useLang();
  const t = tr(lang);
  const sector = useContent().getSector(p.sector);
  const counts = mediaCounts(lang, p.counts);
  const name = (lang === 'ar' && p.nameAr) || p.name;
  // Second-language name under the title.
  const altName = lang === 'ar' ? (p.nameAr ? p.name : null) : p.nameAr;

  const banner = BANNER[p.slug];

  return (
    <>
      <section className="env-ink case-hero">
        <div className="wrap">
          <p className="mono mute" style={{ marginBottom: 22 }}>
            {sector ? <Link to={'/work/sector/' + sector.id}>{sector.name}</Link> : categoryName(lang, p.category)}
            {counts ? ' · ' + counts : ''}
          </p>
          <div className="grid">
            <div className="t">
              <h1 className="d2">{name}</h1>
              {altName && (
                <span className="ar" lang={lang === 'ar' ? 'en' : 'ar'}>
                  {altName}
                </span>
              )}
            </div>
          </div>
          {p.summary && lang !== 'ar' && (
            <p className="d3" style={{ marginTop: 28, maxWidth: '30ch' }}>
              {p.summary}
            </p>
          )}
        </div>
      </section>

      {/* Stage under the title: campaign banner first, then the laptop mockup, then the cover. */}
      {banner ? (
        <section className="case-stage">
          <div className="wrap">
            <Img name={banner} alt={name} className="wp-banner" priority sizes="(max-width: 1280px) 100vw, 1280px" />
          </div>
        </section>
      ) : LAPTOP[p.slug] ? (
        <section className="case-stage">
          <div className="wrap" style={{ maxWidth: 1100 }}>
            <Laptop mockup={LAPTOP[p.slug]} alt={name + t(' website', ' · الموقع')} zoom />
          </div>
        </section>
      ) : (
        p.cover && (
          <section className="case-stage">
            <div className="wrap">
              <CdnPicture media={p.cover} alt={name} className="wp-cover" loading="eager" sizes="(max-width: 1280px) 100vw, 1280px" />
            </div>
          </section>
        )
      )}

      <section className="sec env-paper" aria-labelledby="h-gal">
        <div className="wrap">
          <header className="shead">
            <p className="mono">{t('The work', 'الأعمال')}</p>
            <h2 id="h-gal" className="d2">
              {name}.
            </h2>
          </header>
          <WorkGallery name={name} collections={p.collections} />
          <p style={{ marginTop: 'clamp(40px,6vw,80px)' }}>
            <Link to="/contact" className="btn">
              {t('Play a similar move ', 'العب نقلة مشابهة ')}
              <span className="arr">
                <Icon name="ne" />
              </span>
            </Link>
          </p>
        </div>
      </section>

      {next && (
        <section className="env-red">
          <div className="wrap">
            <Link to={'/work/' + next.slug} className="next">
              <p className="mono">{t('Next game', 'اللعبة التالية') + (next.label ? ' · ' + next.label : '')}</p>
              <h2 className="d1">
                {next.name} <Icon name="right" />
              </h2>
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
