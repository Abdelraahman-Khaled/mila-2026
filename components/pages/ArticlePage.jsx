import { Fragment } from 'react';
import Link from '@/components/Link';
import PostCard from '@/components/PostCard';
import Tagline from '@/components/Tagline';
import ArticleToc from '@/components/ArticleToc';
import { localize, tr } from '@/lib/i18n';

const SITE = (process.env.SITE_URL || 'https://mila-knight.com').replace(/\/+$/, '');
const absolute = (url) => (url && url.startsWith('/') ? SITE + url : url);

function jsonLd(t) {
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: t.title,
      description: t.metaDescription || t.dek,
      image: t.cover ? [absolute(t.cover.url)] : undefined,
      datePublished: t.publishedAt || undefined,
      dateModified: t.updatedAt || t.publishedAt || undefined,
      author: { '@type': 'Organization', name: 'Mila Knight' },
      publisher: { '@type': 'Organization', name: 'Mila Knight' },
      mainEntityOfPage: `${SITE}${localize(`/playbook/${t.slug}`, t.lang || 'en')}`,
    },
  ];
  // Home › The Playbook › this article, in the article's language.
  const lang = t.lang || 'en';
  const ar = lang === 'ar';
  data.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      [ar ? 'الرئيسية' : 'Home', localize('/', lang)],
      [ar ? 'دليل اللعب' : 'The Playbook', localize('/playbook', lang)],
      [t.title, localize(`/playbook/${t.slug}`, lang)],
    ].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
  });
  if (t.faqs?.length) {
    data.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() },
      })),
    });
  }
  // "<" is escaped so the content can never close the script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export default function ArticlePage({ article: t, more = [], lang = 'en' }) {
  const tx = tr(lang);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(t) }} />
      <article className="env-paper" dir={t.dir} lang={t.lang}>
        <header className="art-cover">
          {t.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={t.cover.url}
              srcSet={`${t.cover.smUrl} 800w, ${t.cover.url} 1600w`}
              sizes="100vw"
              alt={t.cover.alt || t.title}
              fetchPriority="high"
            />
          )}
          <div className="wrap art-head">
            <p className="mono" style={{ marginBottom: 20 }}>
              <Link to="/playbook">{tx('The Playbook', 'دليل اللعب')}</Link>
              {' · '}
              {t.kicker}
              {t.read && (
                <>
                  {' · '}
                  {t.read}
                  {tx(' read', '')}
                </>
              )}
            </p>
            <h1 className="d2">{t.title}</h1>
            {t.dek && (
              <p className="lede" style={{ marginTop: 28 }}>
                {t.dek}
              </p>
            )}
          </div>
        </header>
        <div className="wrap art-body" style={{ paddingTop: 'clamp(60px,8vw,110px)' }}>
          <aside className="art-meta mono">
            {tx('Mila Knight', 'ميلا نايت')}
            <br />
            {tx('The Playbook', 'دليل اللعب')}
            <br />
            <br />
            <Tagline />
            <ArticleToc
              items={[
                ...(t.toc || []),
                ...(t.faqs.length > 0 ? [{ id: 'art-faq-h', title: tx('Questions we get asked', 'أسئلة تجينا كثير') }] : []),
              ]}
            />
          </aside>
          {t.sections.map((s) => (
            <Fragment key={s.id}>
              {s.html && <div className="art-rich" dangerouslySetInnerHTML={{ __html: s.html }} />}
              {s.photos.length > 0 && (
                <div className={'art-photos' + (s.photos.length > 1 ? ' multi' : '')}>
                  {s.photos.map((p) => (
                    <figure key={p.url}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.smUrl}
                        srcSet={`${p.smUrl} 800w, ${p.url} 1600w`}
                        sizes="(max-width: 860px) 100vw, 50vw"
                        width={p.width}
                        height={p.height}
                        alt={p.alt || t.title}
                        loading="lazy"
                        decoding="async"
                      />
                      {p.alt && <figcaption className="mono">{p.alt}</figcaption>}
                    </figure>
                  ))}
                </div>
              )}
            </Fragment>
          ))}
          {t.faqs.length > 0 && (
            <section className="art-faq" aria-labelledby="art-faq-h">
              <h2 id="art-faq-h">{tx('Questions we get asked', 'أسئلة تجينا كثير')}</h2>
              {t.faqs.map((f, i) => (
                <details key={i}>
                  <summary>{f.q}</summary>
                  <div dangerouslySetInnerHTML={{ __html: f.a }} />
                </details>
              ))}
            </section>
          )}
        </div>
      </article>
      {more.length > 0 && (
        <section className="env-ink sec">
          <div className="wrap">
            <p className="mono mute" style={{ marginBottom: 30 }}>
              {tx('Keep reading', 'كمّل القراءة')}
            </p>
            <div className="pb-grid">
              {more.map((a) => (
                <PostCard key={a.slug} a={a} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
