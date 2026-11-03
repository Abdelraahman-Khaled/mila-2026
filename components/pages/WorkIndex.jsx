'use client';

import { useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from '@/components/Link';
import Stage from '@/components/mockups/Stage';
import { PROJECTS, SECTORS, SERVICES, SLOTS, getSector } from '@/lib/data';
import Icon from '@/components/Icon';

const sectorFrom = (pathname) => {
  const [, work, sector, id] = (pathname || '').split('/');
  return work === 'work' && sector === 'sector' && SECTORS.find((s) => s.id === id) ? id : 'all';
};

/**
 * Portfolio with sector + service filters. Changing the sector updates the URL
 * with history.pushState (no navigation), so the service filter is kept and
 * back/forward still work — same as the original "silent" hash update.
 */
export default function WorkIndex() {
  const sector = sectorFrom(usePathname());
  const [service, setService] = useState('all');
  const games = useMemo(
    () => PROJECTS.filter((p) => (sector === 'all' || p.sector === sector) && (service === 'all' || p.services.includes(service))),
    [sector, service],
  );
  const setSector = (id) => window.history.pushState(null, '', id === 'all' ? '/work' : '/work/sector/' + id);

  return (
    <>
      <section className="env-paper">
        <div className="wrap phead">
          <p className="mono">
            {'Work · '}
            {sector === 'all' ? 'All sectors' : getSector(sector).name}
          </p>
          <h1 className="d1">
            {sector === 'all' ? (
              <>
                Games
                <br />
                <em>we&apos;ve won.</em>
              </>
            ) : (
              getSector(sector).name
            )}
          </h1>
        </div>
        <div className="wrap" style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
          <div className="filters" role="group" aria-label="Filter by sector">
            <span className="lab mono">Sector</span>
            <button aria-pressed={sector === 'all'} onClick={() => setSector('all')}>
              All healthcare
            </button>
            {SECTORS.map((s) => (
              <button key={s.id} aria-pressed={sector === s.id} onClick={() => setSector(s.id)}>
                {s.name}
              </button>
            ))}
          </div>
          <div className="filters" role="group" aria-label="Filter by service">
            <span className="lab mono">Service</span>
            <button aria-pressed={service === 'all'} onClick={() => setService('all')}>
              Any
            </button>
            {SERVICES.map((s) => (
              <button key={s.id} aria-pressed={service === s.id} onClick={() => setService(s.id)}>
                {s.name}
              </button>
            ))}
          </div>
          <p className="count mono" aria-live="polite">
            {games.length} {games.length === 1 ? 'game' : 'games'}
          </p>
          {games.length ? (
            <div className="ggrid" style={{ marginTop: 10 }}>
              {games.map((p, i) => (
                <Link key={p.slug + sector + service} to={'/work/' + p.slug} className="gcard" style={{ animationDelay: i * 0.06 + 's' }}>
                  <div className="gimg">
                    <Stage p={p} small />
                  </div>
                  <div className="gt">
                    <div>
                      <p className="mono mute" style={{ marginBottom: 8 }}>
                        {'Game '}
                        {String(PROJECTS.indexOf(p) + 1).padStart(2, '0')}
                        {' · '}
                        {getSector(p.sector).name}
                      </p>
                      <h3>{p.short}</h3>
                    </div>
                    <span className="mono" style={{ color: 'var(--red)' }}>
                      Open <Icon name="ne" />
                    </span>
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
            </div>
          ) : (
            <div className="empty">
              <p className="d3">No project matches both filters yet.</p>
              <p style={{ marginTop: 20 }}>
                <button
                  className="tlink"
                  onClick={() => {
                    setService('all');
                    setSector('all');
                  }}
                >
                  Clear filters
                </button>
              </p>
            </div>
          )}
        </div>
      </section>
      <section className="sec env-paper2" id="reserved" aria-labelledby="h-res">
        <div className="wrap">
          <header className="shead">
            <p className="mono">Beyond healthcare</p>
            <h2 id="h-res" className="d2">
              Room for the rest of the portfolio.
            </h2>
          </header>
          <div className="ggrid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
            {SLOTS.map((s) => (
              <div key={s.id} className="gslot">
                <div>
                  <p className="mono">Coming soon</p>
                  <p className="d3" style={{ marginTop: 10 }}>
                    Next board
                  </p>
                  <p style={{ marginTop: 8 }}>{s.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
