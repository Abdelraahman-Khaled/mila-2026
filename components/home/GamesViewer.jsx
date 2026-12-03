'use client';

import { useRef, useState } from 'react';
import Link from '@/components/Link';
import SplitText from '@/components/motion/SplitText';
import Img from '@/components/Img';
import Stage from '@/components/mockups/Stage';
import { BANNER } from '@/lib/assets';
import { useContent, useLang } from '@/components/lang';
import { tr } from '@/lib/i18n';
import Icon from '@/components/Icon';

/** Home: "Games we've won" — tabbed project viewer (arrow keys supported). */
export default function GamesViewer() {
  const lang = useLang();
  const t = tr(lang);
  const { PROJECTS, getSector, getService } = useContent();
  const [i, setI] = useState(0);
  const list = useRef(null);
  const p = PROJECTS[i];
  const select = (k) => setI((k + PROJECTS.length) % PROJECTS.length);
  const focusTab = (k) => list.current?.querySelectorAll('button')[k]?.focus();

  return (
    <section className="sec env-ink" aria-labelledby="h-games">
      <div className="wrap">
        <header className="shead grid">
          <div style={{ gridColumn: '1 / span 8' }}>
            <p className="mono">{t('Selected work · Healthcare', 'أعمال مختارة · القطاع الصحي')}</p>
            <SplitText as="h2" className="d2" text={t("Games\nwe've won.", 'ألعاب\nكسبناها.')} accent={[1]} />
          </div>
          <p className="lede mute" style={{ gridColumn: '9 / span 4', alignSelf: 'end' }}>
            {t('Real clients. Real work. Real numbers where they exist.', 'عملاء حقيقيون. شغل حقيقي. وأرقام حقيقية متى ما توفرت.')}
          </p>
        </header>
        <div className="viewer">
          <ol
            className="vlist"
            role="tablist"
            aria-label={t('Projects', 'المشاريع')}
            ref={list}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === (lang === 'ar' ? 'ArrowLeft' : 'ArrowRight')) {
                e.preventDefault();
                select(i + 1);
                focusTab((i + 1) % PROJECTS.length);
              }
              if (e.key === 'ArrowUp' || e.key === (lang === 'ar' ? 'ArrowRight' : 'ArrowLeft')) {
                e.preventDefault();
                select(i - 1);
                focusTab((i - 1 + PROJECTS.length) % PROJECTS.length);
              }
              if (e.key === 'Home' || e.key === 'End') {
                e.preventDefault();
                const k = e.key === 'Home' ? 0 : PROJECTS.length - 1;
                select(k);
                focusTab(k);
              }
            }}
          >
            {PROJECTS.map((x, k) => (
              <li key={x.slug} role="presentation">
                <button
                  role="tab"
                  aria-selected={k === i}
                  tabIndex={k === i ? 0 : -1}
                  onClick={() => select(k)}
                  id={'g-' + x.slug}
                  aria-controls="vstage"
                >
                  <span className="mono">{String(k + 1).padStart(2, '0')}</span>
                  <b>{x.short}</b>
                  <em className="mono">{getSector(x.sector).name}</em>
                </button>
              </li>
            ))}
          </ol>
          <div className="vstage" id="vstage" role="tabpanel" aria-labelledby={'g-' + p.slug}>
            <div key={p.slug} className="vstage-img">
              {BANNER[p.slug] ? (
                <Img name={BANNER[p.slug]} alt={p.short} className="wp-banner" loading="lazy" sizes="(max-width: 1280px) 100vw, 900px" />
              ) : (
                <Stage p={p} />
              )}
            </div>
            <div key={p.slug + 'r'} className="vrec">
              <div>
                <p className="mono mute">{t('The board', 'الرقعة')}</p>
                <p>{p.board}</p>
              </div>
              <div>
                <p className="mono mute">{t('Our move', 'نقلتنا')}</p>
                <p>{p.services.map((s) => getService(s).name).join(' · ')}</p>
              </div>
              <div className="res">
                <p className="mono red">{t('Result', 'النتيجة')}</p>
                {p.big ? (
                  <p>
                    <b className="bignum">{p.big}</b> {p.result}
                  </p>
                ) : (
                  <p>{p.result}</p>
                )}
              </div>
            </div>
            <div className="vnav">
              <button type="button" onClick={() => select(i - 1)} aria-label={t('Previous project', 'المشروع السابق')}>
                <Icon name="left" />
              </button>
              <span className="mono mute">
                {t(`Game ${i + 1} of ${PROJECTS.length}`, `اللعبة ${i + 1} من ${PROJECTS.length}`)}
              </span>
              <button type="button" onClick={() => select(i + 1)} aria-label={t('Next project', 'المشروع التالي')}>
                <Icon name="right" />
              </button>
              <Link to={'/work/' + p.slug} className="btn" style={{ marginInlineStart: 'auto' }} data-cursor={t('Open', 'افتح')}>
                {t('Open the full game ', 'افتح اللعبة كاملة ')}
                <span className="arr"><Icon name="ne" /></span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
