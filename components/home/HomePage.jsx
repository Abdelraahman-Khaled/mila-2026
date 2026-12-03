'use client';

import { Suspense } from 'react';
import Img from '@/components/Img';
import Link from '@/components/Link';
import FinalCta from '@/components/FinalCta';
import PostCard from '@/components/PostCard';
import GamePlan from '@/components/GamePlan';
import Marquee from '@/components/motion/Marquee';
import SplitText from '@/components/motion/SplitText';
import CountUp from '@/components/motion/CountUp';
import NavBoard from '@/components/chess/NavBoard';
import ServicesGame from '@/components/chess/ServicesGame';
import MiniBoard from '@/components/chess/MiniBoard';
import Hero from './Hero';
import PovKnight from './PovKnight';
import GamesViewer from './GamesViewer';
import Icon from '@/components/Icon';
import { useContent, useLang } from '@/components/lang';
import { CdnPicture } from '@/components/CdnMedia';
import { BANNER } from '@/lib/assets';
import { categoryName, plural, tr } from '@/lib/i18n';

const logo = ([key, name]) => (
  <span className="lg">
    {/* eager: lazy images inside the moving marquee never got loaded and left empty boxes */}
    <Img name={key} alt={name} loading="eager" decoding="async" />
  </span>
);

export default function HomePage({ articles = [], extra = [] }) {
  const lang = useLang();
  const t = tr(lang);
  const { PROJECTS, SECTORS, SLOTS, CLIENT_COUNT, PARTNER_LOGOS, getProject } = useContent();

  // "Choose your board": the healthcare sectors (written case studies), then the
  // non-medical work that lives in the database. Empty slots only pad the last row.
  const dbName = (p) => (lang === 'ar' && p.nameAr) || p.name;
  const boards = [
    ...SECTORS.filter((s) => s.parent === 'healthcare').map((s) => {
      const games = PROJECTS.filter((p) => p.sector === s.id);
      return {
        id: s.id,
        to: '/work/sector/' + s.id,
        label: t('Healthcare', 'القطاع الصحي'),
        name: s.name,
        // A campaign banner (if any case study in the board has one) wins over the first cover.
        asset: BANNER[games.find((p) => BANNER[p.slug])?.slug] || games[0]?.cover,
        count: games.length,
        names: games.map((p) => p.short),
      };
    }),
    ...SECTORS.filter((s) => s.parent !== 'healthcare').map((s) => {
      const games = extra.filter((p) => p.sector === s.id && p.cover);
      return {
        id: s.id,
        to: '/work/sector/' + s.id,
        label: categoryName(lang, games[0]?.category),
        name: s.name,
        // A campaign banner (if any project in the board has one) wins over the first cover.
        asset: BANNER[games.find((p) => BANNER[p.slug])?.slug],
        media: games[0]?.cover,
        count: games.length,
        names: games.map(dbName),
      };
    }),
    (() => {
      const known = new Set(SECTORS.map((s) => s.id));
      const games = extra.filter((p) => !known.has(p.sector) && p.category !== 'Medical' && p.cover);
      return {
        id: 'beyond',
        to: '/work',
        label: t('Other sectors', 'قطاعات أخرى'),
        name: t('Beyond healthcare', 'خارج القطاع الصحي'),
        // A campaign banner (if any project in the board has one) wins over the first cover.
        asset: BANNER[games.find((p) => BANNER[p.slug])?.slug],
        media: games[0]?.cover,
        count: games.length,
        names: games.map(dbName),
      };
    })(),
  ].filter((b) => b.count > 0 && (b.asset || b.media));
  const half = Math.ceil(PARTNER_LOGOS.length / 2);
  const saigh = getProject('dr-alsaigh').short;
  const munifi = getProject('dr-almunifi').short;

  const RESULTS = [
    ['177', '', t('keywords on Google page one', 'كلمة مفتاحية في الصفحة الأولى على Google'), saigh],
    ['53', '', t('patient conversations in 27 days', 'محادثة مع مرضى خلال 27 يومًا'), munifi],
    ['9000', '+', t('daily Google impressions', 'ظهور يومي على Google'), saigh],
    ['95', '%', t('site health on Semrush', 'صحة الموقع على Semrush'), saigh],
  ];

  const STEPS = [
    [1, t('Read the board', 'اقرأ السوق'), t('We study the business first: the market, the competition, the numbers.', 'ندرس البزنس أولًا: السوق، المنافسين، والأرقام.')],
    [2, t('Find the move', 'اختر النقلة'), t('We choose the one move that changes the outcome, not ten that make noise.', 'نختار النقلة الوحيدة اللي تغيّر النتيجة، مو عشر نقلات تعمل ضجيج.')],
    [3, t('Checkmate', 'كش ملك'), t('We measure what the business feels: rankings, enquiries, conversations.', 'نقيس اللي ينعكس على البزنس: الترتيب، الاستفسارات، والمحادثات.')],
  ];

  return (
    <>
      <Suspense>
        <Hero />
      </Suspense>

      <Suspense>
        <section className="sec env-ink" aria-label={t('Point of view', 'وجهة نظرنا')}>
          <div className="wrap pov2">
            <div>
              <p className="mono">{t('Point of view', 'وجهة نظرنا')}</p>
              <SplitText
                as="h2"
                className="d2"
                text={t('Others push\npawns.\nWe play the knight.', 'غيرنا يهتم\nبالكمية.\nواحنا نهتم بالنتيجة.')}
                accent={[2]}
              />
              <p className="lede mute" style={{ marginTop: 28 }}>
                {t(
                  "More isn't a strategy. We find the one move that changes the outcome, then measure it the way your business does.",
                  'الكثرة مو استراتيجية. نركّز على الخطوة اللي تفرق فعلًا، ونقيسها بالأرقام اللي تهم بزنسك.',
                )}
              </p>
            </div>
            <PovKnight />
          </div>
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-deep clients" aria-labelledby="h-cl">
          <div className="wrap">
            <header className="cl-head">
              <SplitText as="h2" className="d2" text={t('Brands that\ntrust the move.', 'علامات\nوثقت فينا.')} accent={[1]} />
              <div className="cl-count">
                <b className="bignum">
                  <CountUp to={CLIENT_COUNT} suffix="+" />
                </b>
                <span className="mono mute">{t("brands we've worked with", 'علامة اشتغلنا معها')}</span>
              </div>
            </header>
          </div>
          <Marquee className="logos" items={PARTNER_LOGOS.slice(0, half)} speed={38} sep="" render={logo} />
          <Marquee className="logos" reverse items={PARTNER_LOGOS.slice(half)} speed={42} sep="" render={logo} />
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-ink" aria-label={t('Make your move', 'العب نقلتك')}>
          <div className="wrap">
            <NavBoard>
              <p className="mono">{t('Make your move', 'العب نقلتك')}</p>
              <SplitText as="h2" className="d2" text={t("Pick a square.\nWe'll take you there.", 'اختر مربعًا.\nونوديك له.')} accent={[1]} />
              <p className="lede mute" style={{ marginTop: 22 }}>
                {t('The whole site is a board. Move the knight to explore it.', 'الموقع كله رقعة شطرنج. حرّك الحصان واستكشفه.')}
              </p>
            </NavBoard>
          </div>
        </section>
      </Suspense>

      <Suspense>
        <GamesViewer />
      </Suspense>

      <Suspense>
        <section className="rband env-red" aria-label={t('Results', 'النتائج')}>
          <div className="wrap rgrid">
            {RESULTS.map(([to, suffix, label, who]) => (
              <div key={label} className="rv">
                <b>
                  <CountUp to={to} suffix={suffix} />
                </b>
                <span>{label}</span>
                <em className="mono">{who}</em>
              </div>
            ))}
          </div>
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-paper" aria-labelledby="h-how">
          <div className="wrap">
            <header className="shead">
              <p className="mono">{t('How we play', 'كيف نلعب')}</p>
              <SplitText as="h2" className="d2" text={t('Three moves.\nEvery account.', 'ثلاث نقلات.\nمع كل عميل.')} accent={[1]} />
            </header>
            <div className="how">
              {STEPS.map(([n, title, text]) => (
                <div key={n} className="how-step rv" style={{ '--d': n * 0.12 + 's' }}>
                  <MiniBoard step={n} />
                  <p className="mono red">
                    {t('Move ', 'النقلة ')}
                    {n}
                  </p>
                  <h3 className="d3" style={{ marginTop: 8 }}>
                    {title}
                  </h3>
                  <p className="mute" style={{ marginTop: 12, fontSize: 18 }}>
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-deep" aria-labelledby="h-svc">
          <div className="wrap">
            <header className="shead grid">
              <div style={{ gridColumn: '1 / span 8' }}>
                <p className="mono">{t('Services', 'خدماتنا')}</p>
                <SplitText as="h2" className="d2" text={t('Your problem is\nthe opponent.', 'وش اللي يوقف\nنمو بزنسك؟')} accent={[1]} />
              </div>
              <p className="lede mute" style={{ gridColumn: '9 / span 4', alignSelf: 'end' }}>
                {t(
                  "Take a piece to see which services we'd play, and where we've played them.",
                  'اختر التحدي اللي تواجهه، وشوف الخدمة اللي تحله ونتائجنا مع عملاء قبلك.',
                )}
              </p>
            </header>
            <ServicesGame />
          </div>
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-ink gpsec" id="plan" aria-labelledby="h-plan">
          <div className="wrap">
            <header className="shead grid">
              <div style={{ gridColumn: '1 / span 8' }}>
                <p className="mono">{t('Free tool', 'ابدأ من هنا')}</p>
                <SplitText
                  as="h2"
                  className="d2"
                  text={t('Get your game plan.\nFree, in 60 seconds.', 'خذ خطتك التسويقية.\nمجانًا، في 60 ثانية.')}
                  accent={[1]}
                />
              </div>
              <p className="lede mute" style={{ gridColumn: '9 / span 4', alignSelf: 'end' }}>
                {t(
                  'Three questions. A written plan with the moves, the services and what to measure.',
                  'ثلاثة أسئلة، وتوصلك خطة مكتوبة فيها الخطوات، والخدمات، وإيش تقيس.',
                )}
              </p>
            </header>
            <GamePlan />
          </div>
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-paper2" aria-labelledby="h-ind">
          <div className="wrap">
            <header className="shead">
              <p className="mono">{t('Industries', 'القطاعات')}</p>
              <SplitText as="h2" className="d2" text={t('Choose your\nboard.', 'اختر\nقطاعك.')} accent={[1]} />
            </header>
            <div className="boards">
              {boards.map((b) => (
                <Link key={b.id} to={b.to} className="btile rv" data-cursor={t('Open', 'افتح')}>
                  {/* Covers come in every shape (site screenshots, square and portrait posts),
                      so the whole image is shown over a blurred copy of itself. */}
                  <div className="btile-img">
                    {[true, false].map((bg) => (
                      <div key={String(bg)} className={bg ? 'btile-bg' : 'btile-fg'} aria-hidden={bg || undefined}>
                        {b.asset ? (
                          <Img name={b.asset} alt={t('Our work in ', 'أعمالنا في ') + b.name} loading="lazy" sizes="(max-width: 860px) 100vw, 33vw" />
                        ) : (
                          <CdnPicture media={b.media} alt={t('Our work in ', 'أعمالنا في ') + b.name} sizes="(max-width: 860px) 100vw, 33vw" />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="btile-t">
                    <p className="mono mute">
                      {b.label}
                      {' · '}
                      {plural(lang, b.count, ['game', 'games'], ['لعبة واحدة', 'لعبتان', 'ألعاب', 'لعبة'])}
                    </p>
                    <h3>{b.name}</h3>
                    <p className="mute">{b.names.join(' · ')}</p>
                  </div>
                </Link>
              ))}
              {SLOTS.slice(0, (3 - (boards.length % 3)) % 3).map((s) => (
                <div key={s.id} className="btile slot">
                  <div className="btile-img checker" />
                  <div className="btile-t">
                    <p className="mono mute">{t('Coming soon', 'قريبًا')}</p>
                    <h3>{t('Next board', 'الرقعة القادمة')}</h3>
                    <p className="mute">{t('Space for our non-medical work.', 'مساحة لأعمالنا خارج القطاع الطبي.')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Suspense>

      {articles.length > 0 && (
        <Suspense>
          <section className="sec env-ink" aria-labelledby="h-pb">
            <div className="wrap">
              <header className="shead grid">
                <div style={{ gridColumn: '1 / span 8' }}>
                  <p className="mono">{t('The Playbook · Blog', 'دليل اللعب · المدونة')}</p>
                  <SplitText as="h2" className="d2" text={t("The moves\nwe've learned.", 'النقلات\nاللي تعلمناها.')} accent={[1]} />
                </div>
                <div
                  style={{
                    gridColumn: '9 / span 4',
                    alignSelf: 'end',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                    alignItems: 'flex-start',
                  }}
                >
                  <Link to="/playbook" className="tlink">
                    {t('Read the playbook ', 'اقرأ دليل اللعب ')}
                    <span className="arr"><Icon name="ne" /></span>
                  </Link>
                </div>
              </header>
              <div className="pb-grid">
                {articles.slice(0, 3).map((a) => (
                  <PostCard key={a.slug} a={a} />
                ))}
              </div>
            </div>
          </section>
        </Suspense>
      )}

      <Suspense>
        <FinalCta />
      </Suspense>
    </>
  );
}
