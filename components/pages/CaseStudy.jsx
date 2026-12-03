'use client';

import Img from '@/components/Img';
import Link from '@/components/Link';
import Laptop from '@/components/mockups/Laptop';
import Phone from '@/components/mockups/Phone';
import Stage from '@/components/mockups/Stage';
import { BANNER, LAPTOP } from '@/lib/assets';
import { ProofShot, SocialGrid } from './CaseGallery';
import WorkGallery from './WorkGallery';
import { useContent, useLang } from '@/components/lang';
import { content } from '@/lib/content';
import { plural, tr } from '@/lib/i18n';
import Icon from '@/components/Icon';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export default function CaseStudy({ project: t, media, next }) {
  const lang = useLang();
  const tx = tr(lang);
  const { PROJECTS, getSector, getService } = useContent();
  const idx = PROJECTS.findIndex((p) => p.slug === t.slug);
  // Second-language name under the title: Arabic on the English page, English on the Arabic page.
  const altName = lang === 'ar' ? content('en').getProject(t.slug)?.name : t.ar;
  // CDN uploads join the curated sections: images into the social grid, videos below it.
  const all = media?.collections?.flatMap((c) => c.media) ?? [];
  // Wide images (website screenshots, banners) get their own block instead of the portrait social grid.
  const isWide = (m) => m.width && m.height && m.width / m.height > 1.2;
  const images = all.filter((m) => m.kind === 'image' && !isWide(m));
  const wide = all.filter((m) => m.kind === 'image' && isWide(m));
  const videos = all.filter((m) => m.kind === 'video');
  const designs = (t.social?.length || 0) + images.length;

  return (
    <>
      <section className="env-ink case-hero">
        <div className="wrap">
          <p className="mono mute" style={{ marginBottom: 22 }}>
            {tx('Game ', 'اللعبة ')}
            {String(idx + 1).padStart(2, '0')}
            {' · '}
            <Link to={'/work/sector/' + t.sector}>{getSector(t.sector).name}</Link>
            {' · '}
            {t.place}
          </p>
          <div className="grid">
            <div className="t">
              <h1 className="d2">{t.name}</h1>
              <span className="ar" lang={lang === 'ar' ? 'en' : 'ar'}>
                {altName}
              </span>
            </div>
            {t.logo && (
              <div className="logo">
                <Img name={t.logo} alt={tx(t.short + ' logo', 'شعار ' + t.short)} priority />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="case-stage env-deep" aria-label={tx('Project showcase', 'عرض المشروع')}>
        <div className="wrap">
          {/* Campaign banner when there is one (like the other project pages); the laptop stays in the Web section below. */}
          {BANNER[t.slug] ? (
            <Img name={BANNER[t.slug]} alt={t.name} className="wp-banner" priority sizes="(max-width: 1280px) 100vw, 1280px" />
          ) : (
            <Stage p={t} />
          )}
        </div>
      </section>

      <section className="env-paper sec">
        <div className="wrap">
          <div className="record">
            <div className="rv">
              <p className="mono mute">{tx('Move 1', 'النقلة 1')}</p>
              <h3>{tx('The board', 'الرقعة')}</h3>
              <p>{t.board}</p>
              <p className="mono mute" style={{ marginTop: 14 }}>
                {t.period || tx('Ongoing engagement', 'تعاون مستمر')}
              </p>
            </div>
            <div className="rv" style={{ '--d': '.1s' }}>
              <p className="mono mute">{tx('Move 2', 'النقلة 2')}</p>
              <h3>{tx('Our move', 'نقلتنا')}</h3>
              <div className="movesvc">
                {t.services.map((s) => (
                  <span key={s}>{getService(s).name}</span>
                ))}
              </div>
            </div>
            <div className="res rv" style={{ '--d': '.2s' }}>
              <p className="mono red">{tx('Move 3', 'النقلة 3')}</p>
              <h3>{tx('Checkmate', 'كش ملك')}</h3>
              {t.big ? (
                <p>
                  <b className="bignum">{t.big}</b>
                  {t.result}
                </p>
              ) : (
                <p style={{ fontWeight: 650 }}>{t.result}</p>
              )}
            </div>
          </div>

          {t.metrics && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Verified results', 'نتائج موثّقة')}</span>
                <span>{t.period}</span>
              </p>
              <div className="metrics">
                {t.metrics.map((m) => (
                  <div key={m.l} className="rv">
                    <b>{m.v}</b>
                    <span>{m.l}</span>
                    <small>{m.from}</small>
                  </div>
                ))}
              </div>
              {t.extra && <p style={{ marginTop: 26, fontWeight: 600 }}>{t.extra}</p>}
            </div>
          )}

          {t.funnel && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Campaign funnel · verified', 'مسار الحملة · موثّق')}</span>
                <span>{t.period}</span>
              </p>
              <div className="funnel">
                {t.funnel.map((f) => (
                  <div
                    key={f.l}
                    className={'rv' + (f.hi ? ' hi' : '')}
                    style={{ '--fs': f.hi ? 'clamp(4rem,10vw,9rem)' : 'clamp(2.4rem,5vw,4.6rem)' }}
                  >
                    <b>{f.v}</b>
                    <span>{f.l}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(t.web || LAPTOP[t.slug]) && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Website · live site screenshot', 'الموقع · لقطة من الموقع المباشر')}</span>
                {t.web && (
                  <a href={t.web[0].href} {...ext}>
                    {t.web[0].url} <Icon name="ne" />
                  </a>
                )}
              </p>
              <div style={{ maxWidth: 1000, margin: '0 auto' }}>
                <Laptop w={t.web?.[0]} mockup={LAPTOP[t.slug]} alt={tx(t.short + ' website', 'موقع ' + t.short)} zoom />
              </div>
            </div>
          )}

          {designs > 0 && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Social media designs', 'تصاميم السوشيال ميديا')}</span>
                <span>
                  {tx(`${designs} selected · click to enlarge`, `${plural('ar', designs, [], ['تصميم واحد', 'تصميمان', 'تصاميم مختارة', 'تصميمًا مختارًا'])} · اضغط للتكبير`)}
                </span>
              </p>
              <SocialGrid short={t.short} social={t.social} media={images} />
            </div>
          )}

          {wide.length > 0 && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Web & banners', 'الموقع والبانرات')}</span>
                <span>{wide.length}</span>
              </p>
              <WorkGallery name={t.short} collections={[{ id: 'wide', media: wide }]} />
            </div>
          )}

          {videos.length > 0 && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Videos', 'الفيديوهات')}</span>
                <span>{videos.length}</span>
              </p>
              <WorkGallery name={t.short} collections={[{ id: 'videos', media: videos }]} />
            </div>
          )}

          {/* Google Drive links only when there are no playable uploads above */}
          {t.video && !videos.length && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Video', 'فيديو')}</span>
                <span>{tx('Opens Google Drive', 'يفتح على Google Drive')}</span>
              </p>
              <div className="vidgrid">
                {t.video.map((v, i) => (
                  <a key={v.img} href={v.href} {...ext} aria-label={tx(`${t.short} video ${i + 1} (opens Google Drive)`, `فيديو ${i + 1} لـ ${t.short} (يفتح على Google Drive)`)} className="rv">
                    <Phone src={v.img} kind="video" alt={tx(`${t.short} video ${i + 1}`, `فيديو ${i + 1} لـ ${t.short}`)} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {t.identity && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('Visual identity', 'الهوية البصرية')}</span>
                <span>{tx('Logo', 'الشعار')}</span>
              </p>
              <div
                style={{ maxWidth: 380, aspectRatio: '1', background: 'var(--ink)', display: 'grid', placeItems: 'center' }}
                className="rv"
              >
                <Img name={t.logo} alt={tx(t.short + ' visual identity', 'الهوية البصرية لـ ' + t.short)} loading="lazy" style={{ width: '66%' }} />
              </div>
            </div>
          )}

          {t.chatbot && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('AI chatbot', 'شات بوت بالذكاء الاصطناعي')}</span>
                <span>{tx('Screenshot to be supplied', 'لقطة الشاشة قريبًا')}</span>
              </p>
              <p className="d3 rv" style={{ maxWidth: '20ch' }}>
                {tx(`An AI assistant that answers client questions, built for ${t.short}.`, `مساعد ذكي يجاوب على أسئلة العملاء، صمّمناه لـ ${t.short}.`)}
              </p>
            </div>
          )}

          {t.proof && (
            <div className="evgroup">
              <p className="mono">
                <span>{tx('From the client', 'من العميل')}</span>
                <span>
                  {tx('WhatsApp · ', 'واتساب · ')}
                  {t.proof.date}
                </span>
              </p>
              <div className="proof">
                <ProofShot short={t.short} proof={t.proof} />
                <blockquote className="rv">
                  <p className="qt">“{t.proof.quote}”</p>
                  {/* On the Arabic page the quote is already the original Arabic. */}
                  {lang !== 'ar' && (
                    <>
                      <p className="ar" lang="ar">
                        {t.proof.ar}
                      </p>
                      <p className="mono mute" style={{ marginTop: 14 }}>
                        Translated from Arabic
                      </p>
                    </>
                  )}
                </blockquote>
              </div>
            </div>
          )}

          <div className="evgroup grid" style={{ rowGap: 24 }}>
            <p className="d3" style={{ gridColumn: '1 / span 7' }}>
              {t.relevance}
            </p>
            <div style={{ gridColumn: '9 / span 4', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
              {t.links.map((l) => (
                <a key={l.href} className="tlink" href={l.href} {...ext}>
                  {l.l} <span className="arr"><Icon name="ne" /></span>
                </a>
              ))}
              <Link to="/contact" className="btn" style={{ marginTop: 10 }}>
                {tx('Play a similar move ', 'العب نقلة مشابهة ')}
                <span className="arr"><Icon name="ne" /></span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {next && (
        <section className="env-red">
          <div className="wrap">
            <Link to={'/work/' + next.slug} className="next">
              <p className="mono">{tx('Next game', 'اللعبة التالية') + (next.label ? ' · ' + next.label : '')}</p>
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
