'use client';

import Link from './Link';
import { useT } from './lang';
import Img from './Img';

// Covers are either an asset key (written articles) or a CDN image from the dashboard.
function Cover({ a, big }) {
  if (a.cover && typeof a.cover === 'object') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={a.cover.smUrl}
        srcSet={`${a.cover.smUrl} 800w, ${a.cover.url} 1600w`}
        sizes={big ? '(max-width: 860px) 100vw, 60vw' : '(max-width: 860px) 100vw, 33vw'}
        alt={a.cover.alt || a.title}
        loading="lazy"
        decoding="async"
      />
    );
  }
  if (!a.cover) return null;
  return (
    <Img
      name={a.cover}
      alt={a.title}
      loading="lazy"
      sizes={big ? '(max-width: 860px) 100vw, 60vw' : '(max-width: 860px) 100vw, 33vw'}
    />
  );
}

export default function PostCard({ a, big }) {
  const t = useT();
  return (
    <Link to={'/playbook/' + a.slug} className={'post rv' + (big ? ' big' : '')} data-cursor={t('Read', 'اقرأ')}>
      <div className="post-img">
        <Cover a={a} big={big} />
        {a.sample && <span className="sample">{t('Sample', 'نموذج')}</span>}
      </div>
      <div className="post-t">
        <p className="mono">
          <span className="red">{a.kicker}</span>
          {a.read && (
            <>
              {' · '}
              {a.read}
              {t(' read', '')}
            </>
          )}
        </p>
        <h3 dir={a.dir}>{a.title}</h3>
        <p className="mute" dir={a.dir}>
          {a.dek}
        </p>
      </div>
    </Link>
  );
}
