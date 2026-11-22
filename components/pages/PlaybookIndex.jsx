'use client';

import { useState } from 'react';
import PostCard from '@/components/PostCard';
import Icon from '@/components/Icon';
import { useT } from '@/components/lang';

const PAGE = 10;

/** Playbook header + filterable article grid (FinalCta is rendered by the page). */
export default function PlaybookIndex({ articles = [] }) {
  const t = useT();
  const [kicker, setKicker] = useState('All');
  const [shown, setShown] = useState(PAGE);
  const kickers = ['All', ...new Set(articles.map((a) => a.kicker))];
  const all = articles.filter((a) => kicker === 'All' || a.kicker === kicker);
  const list = all.slice(0, shown);
  const filter = (k) => {
    setKicker(k);
    setShown(PAGE);
  };

  return (
    <section className="env-ink">
      <div className="wrap phead">
        <p className="mono">{t('The Playbook · Blog', 'دليل اللعب · المدونة')}</p>
        <h1 className="d1">
          {t('The moves', 'النقلات')}
          <br />
          <em>{t("we've learned.", 'اللي تعلمناها.')}</em>
        </h1>
        <p className="lede mute">
          {t(
            'Practical notes on SEO, ads, branding, social and web. Written for people who run businesses.',
            'ملاحظات عملية عن السيو، الإعلانات، الهوية البصرية، السوشيال ميديا والمواقع. مكتوبة لأصحاب البزنس.',
          )}
        </p>
      </div>
      <div className="wrap" style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
        {articles.length === 0 ? (
          <p className="mono mute">{t('No articles yet. The first ones are on the way.', 'ما فيه مقالات للحين. أول المقالات في الطريق.')}</p>
        ) : (
          <>
            {kickers.length > 2 && (
              <div className="pb-filters" role="group" aria-label={t('Filter articles', 'تصفية المقالات')}>
                {kickers.map((k) => (
                  <button key={k} aria-pressed={kicker === k} onClick={() => filter(k)}>
                    {k === 'All' ? t('All', 'الكل') : k}
                  </button>
                ))}
              </div>
            )}
            <div className="pb-grid">
              {list.map((a, i) => (
                <PostCard key={a.slug + kicker} a={a} big={i === 0 && kicker === 'All'} />
              ))}
            </div>
            {shown < all.length && (
              <div className="pb-more">
                <button type="button" className="btn" onClick={() => setShown((n) => n + PAGE)}>
                  {t('Load more ', 'عرض المزيد ')}
                  <span className="arr">
                    <Icon name="down" />
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
