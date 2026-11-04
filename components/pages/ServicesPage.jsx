import FinalCta from '@/components/FinalCta';
import ServicesGame from '@/components/chess/ServicesGame';
import { SERVICES } from '@/lib/data';

export default function ServicesPage({ problem }) {
  return (
    <>
      <section className="env-ink">
        <div className="wrap phead">
          <p className="mono">Services</p>
          <h1 className="d1">
            Your problem is
            <br />
            <em>the opponent.</em>
          </h1>
          <p className="lede mute">Take a piece. The knight shows you the services we&apos;d play, and where we&apos;ve played them.</p>
        </div>
      </section>
      <section className="env-deep sec" style={{ paddingTop: 'clamp(56px,7vw,100px)' }}>
        <div className="wrap">
          <ServicesGame initial={problem} />
        </div>
      </section>
      <section className="sec env-paper">
        <div className="wrap">
          <header className="shead">
            <p className="mono">
              {'All '}
              {SERVICES.length}
              {' services'}
            </p>
            <h2 className="d2 rv">What we deliver.</h2>
          </header>
          <div className="svlist">
            {SERVICES.map((s) => (
              <div key={s.id} className="svrow rv">
                <h3>{s.name}</h3>
                <p style={{ fontSize: 18 }}>{s.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
