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
import { ARTICLES, PROJECTS, SECTORS, SLOTS } from '@/lib/data';
import { CLIENT_COUNT, PARTNER_LOGOS } from '@/lib/clients';
import Icon from '@/components/Icon';

const RESULTS = [
  ['177', '', 'keywords on Google page one', 'Dr. Al-Saigh'],
  ['53', '', 'patient conversations in 27 days', 'Dr. Almunifi'],
  ['9000', '+', 'daily Google impressions', 'Dr. Al-Saigh'],
  ['95', '%', 'site health on Semrush', 'Dr. Al-Saigh'],
];

const STEPS = [
  [1, 'Read the board', 'We study the business first: the market, the competition, the numbers.'],
  [2, 'Find the move', 'We choose the one move that changes the outcome, not ten that make noise.'],
  [3, 'Checkmate', 'We measure what the business feels: rankings, enquiries, conversations.'],
];

const logo = ([key, name]) => (
  <span className="lg">
    <Img name={key} alt={name} loading="lazy" />
  </span>
);

export default function HomePage() {
  const half = Math.ceil(PARTNER_LOGOS.length / 2);
  return (
    <>
      <Suspense>
        <Hero />
      </Suspense>

      <Suspense>
        <section className="sec env-ink" aria-label="Point of view">
          <div className="wrap pov2">
            <div>
              <p className="mono">Point of view</p>
              <SplitText as="h2" className="d2" text={'Others push\npawns.\nWe play the knight.'} accent={[2]} />
              <p className="lede mute" style={{ marginTop: 28 }}>
                More isn&apos;t a strategy. We find the one move that changes the outcome, then measure it the way your business does.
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
              <SplitText as="h2" className="d2" text={'Brands that\ntrust the move.'} accent={[1]} />
              <div className="cl-count">
                <b className="bignum">
                  <CountUp to={CLIENT_COUNT} suffix="+" />
                </b>
                <span className="mono mute">brands we&apos;ve worked with</span>
              </div>
            </header>
          </div>
          <Marquee className="logos" items={PARTNER_LOGOS.slice(0, half)} speed={38} sep="" render={logo} />
          <Marquee className="logos" reverse items={PARTNER_LOGOS.slice(half)} speed={42} sep="" render={logo} />
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-ink" aria-label="Make your move">
          <div className="wrap">
            <NavBoard>
              <p className="mono">Make your move</p>
              <SplitText as="h2" className="d2" text={"Pick a square.\nWe'll take you there."} accent={[1]} />
              <p className="lede mute" style={{ marginTop: 22 }}>
                The whole site is a board. Move the knight to explore it.
              </p>
            </NavBoard>
          </div>
        </section>
      </Suspense>

      <Suspense>
        <GamesViewer />
      </Suspense>

      <Suspense>
        <section className="rband env-red" aria-label="Results">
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
              <p className="mono">How we play</p>
              <SplitText as="h2" className="d2" text={'Three moves.\nEvery account.'} accent={[1]} />
            </header>
            <div className="how">
              {STEPS.map(([n, title, text]) => (
                <div key={n} className="how-step rv" style={{ '--d': n * 0.12 + 's' }}>
                  <MiniBoard step={n} />
                  <p className="mono red">
                    {'Move '}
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
                <p className="mono">Services</p>
                <SplitText as="h2" className="d2" text={'Your problem is\nthe opponent.'} accent={[1]} />
              </div>
              <p className="lede mute" style={{ gridColumn: '9 / span 4', alignSelf: 'end' }}>
                Take a piece to see which services we&apos;d play, and where we&apos;ve played them.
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
                <p className="mono">Free tool</p>
                <SplitText as="h2" className="d2" text={'Get your game plan.\nFree, in 60 seconds.'} accent={[1]} />
              </div>
              <p className="lede mute" style={{ gridColumn: '9 / span 4', alignSelf: 'end' }}>
                Three questions. A written plan with the moves, the services and what to measure.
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
              <p className="mono">Industries</p>
              <SplitText as="h2" className="d2" text={'Choose your\nboard.'} accent={[1]} />
            </header>
            <div className="boards">
              {SECTORS.filter((s) => s.parent === 'healthcare').map((s) => {
                const games = PROJECTS.filter((p) => p.sector === s.id);
                return (
                  <Link key={s.id} to={'/work/sector/' + s.id} className="btile rv" data-cursor="Open">
                    <div className="btile-img">
                      <Img name={games[0].cover} alt="" loading="lazy" sizes="(max-width: 860px) 100vw, 33vw" />
                    </div>
                    <div className="btile-t">
                      <p className="mono mute">
                        {'Healthcare · '}
                        {games.length} {games.length === 1 ? 'game' : 'games'}
                      </p>
                      <h3>{s.name}</h3>
                      <p className="mute">{games.map((p) => p.short).join(' · ')}</p>
                    </div>
                  </Link>
                );
              })}
              {SLOTS.slice(0, 2).map((s) => (
                <div key={s.id} className="btile slot">
                  <div className="btile-img checker" />
                  <div className="btile-t">
                    <p className="mono mute">Coming soon</p>
                    <h3>Next board</h3>
                    <p className="mute">Space for our non-medical work.</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Suspense>

      <Suspense>
        <section className="sec env-ink" aria-labelledby="h-pb">
          <div className="wrap">
            <header className="shead grid">
              <div style={{ gridColumn: '1 / span 8' }}>
                <p className="mono">The Playbook · Blog</p>
                <SplitText as="h2" className="d2" text={"The moves\nwe've learned."} accent={[1]} />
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
                <p className="mono mute">Sample articles for this prototype.</p>
                <Link to="/playbook" className="tlink">
                  {'Read the playbook '}
                  <span className="arr"><Icon name="ne" /></span>
                </Link>
              </div>
            </header>
            <div className="pb-grid">
              {ARTICLES.slice(0, 3).map((a) => (
                <PostCard key={a.slug} a={a} />
              ))}
            </div>
          </div>
        </section>
      </Suspense>

      <Suspense>
        <FinalCta />
      </Suspense>
    </>
  );
}
