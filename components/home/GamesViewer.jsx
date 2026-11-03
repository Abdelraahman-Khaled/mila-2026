'use client';

import { useRef, useState } from 'react';
import Link from '@/components/Link';
import SplitText from '@/components/motion/SplitText';
import Stage from '@/components/mockups/Stage';
import { PROJECTS, getSector, getService } from '@/lib/data';
import Icon from '@/components/Icon';

/** Home: "Games we've won" — tabbed project viewer (arrow keys supported). */
export default function GamesViewer() {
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
            <p className="mono">Selected work · Healthcare</p>
            <SplitText as="h2" className="d2" text={"Games\nwe've won."} accent={[1]} />
          </div>
          <p className="lede mute" style={{ gridColumn: '9 / span 4', alignSelf: 'end' }}>
            Real clients. Real work. Real numbers where they exist.
          </p>
        </header>
        <div className="viewer">
          <ol
            className="vlist"
            role="tablist"
            aria-label="Projects"
            ref={list}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                select(i + 1);
                focusTab((i + 1) % PROJECTS.length);
              }
              if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                select(i - 1);
                focusTab((i - 1 + PROJECTS.length) % PROJECTS.length);
              }
            }}
          >
            {PROJECTS.map((x, k) => (
              <li key={x.slug}>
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
              <Stage p={p} />
            </div>
            <div key={p.slug + 'r'} className="vrec">
              <div>
                <p className="mono mute">The board</p>
                <p>{p.board}</p>
              </div>
              <div>
                <p className="mono mute">Our move</p>
                <p>{p.services.map((s) => getService(s).name).join(' · ')}</p>
              </div>
              <div className="res">
                <p className="mono red">Result</p>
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
              <button type="button" onClick={() => select(i - 1)} aria-label="Previous project">
                <Icon name="left" />
              </button>
              <span className="mono mute">
                {'Game '}
                {i + 1}
                {' of '}
                {PROJECTS.length}
              </span>
              <button type="button" onClick={() => select(i + 1)} aria-label="Next project">
                <Icon name="right" />
              </button>
              <Link to={'/work/' + p.slug} className="btn" style={{ marginLeft: 'auto' }} data-cursor="Open">
                {'Open the full game '}
                <span className="arr"><Icon name="ne" /></span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
