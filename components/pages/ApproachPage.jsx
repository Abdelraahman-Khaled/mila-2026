import Img from '@/components/Img';
import Link from '@/components/Link';
import FinalCta from '@/components/FinalCta';
import { CONTACT } from '@/lib/data';
import Icon from '@/components/Icon';

const PRINCIPLES = [
  ['Move 1 · Read the board.', 'Every engagement starts with the business question, not the content calendar.', 1],
  ['Move 2 · Find the move.', 'One well-chosen move beats ten channels running at half strength.', 2],
  ['Move 3 · Checkmate.', 'We measure what the business feels: page-one rankings, enquiries, conversations.', 3],
];

export default function ApproachPage() {
  return (
    <>
      <section className="env-red">
        <div className="wrap phead">
          <p className="mono" style={{ color: 'var(--ink)' }}>
            About · Our approach
          </p>
          <h1 className="d1">
            Marketing.
            <br />
            <em>With A Business Mind.</em>
          </h1>
          <p className="lede" style={{ fontWeight: 600 }}>
            {'Where creativity meets strategy. For '}
            {CONTACT.years}
            {' years, from '}
            {CONTACT.base}, we&apos;ve helped brands grow through strong marketing and smart business solutions.
          </p>
        </div>
      </section>

      <section className="sec env-paper">
        <div className="wrap facts-big">
          <div className="rv" style={{ gridColumn: '1 / span 3' }}>
            <b>{CONTACT.years}</b>
            <p className="mono" style={{ marginTop: 10 }}>
              Years in practice
            </p>
          </div>
          <div className="rv" style={{ gridColumn: '5 / span 3', marginTop: 50, '--d': '.1s' }}>
            <b>{CONTACT.markets.length}</b>
            <p className="mono" style={{ marginTop: 10 }}>
              {'Markets · '}
              {CONTACT.markets.join(', ')}
            </p>
          </div>
          <div className="rv" style={{ gridColumn: '9 / span 4', marginTop: 100, '--d': '.2s' }}>
            <b>Dubai</b>
            <p className="mono" style={{ marginTop: 10 }}>
              Base · Meydan Free Zone
            </p>
          </div>
        </div>
      </section>

      <section className="sec env-ink">
        <div className="wrap">
          <div className="grid" style={{ rowGap: 40, marginBottom: 'clamp(80px,10vw,140px)' }}>
            <figure style={{ gridColumn: '1 / span 5' }} className="rv">
              <Img
                name="knight-photo"
                alt="The Mila Knight chess knight"
                style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover' }}
                loading="lazy"
                sizes="(max-width: 860px) 100vw, 42vw"
              />
              <figcaption className="mono mute" style={{ marginTop: 12 }}>
                The only piece that doesn&apos;t move in a straight line.
              </figcaption>
            </figure>
            <div style={{ gridColumn: '7 / span 6', alignSelf: 'center' }}>
              <h2 className="d2 rv">Our name is a way of moving.</h2>
              <p className="lede mute rv" style={{ marginTop: 30, '--d': '.1s' }}>
                A knight jumps where others can&apos;t, and arrives from an angle nobody was watching. That&apos;s the brief we give
                ourselves on every account.
              </p>
            </div>
          </div>
          <header className="shead">
            <p className="mono">How we work</p>
          </header>
          <div className="principles">
            {PRINCIPLES.map(([title, text, n]) => (
              <div key={title} className="principle rv" style={{ '--c': n }}>
                <h3 className="d3">{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="grid" style={{ marginTop: 'clamp(80px,10vw,140px)', rowGap: 30 }}>
            <div style={{ gridColumn: '1 / span 6' }} className="rv">
              <p className="mono red" style={{ marginBottom: 14 }}>
                Our mission
              </p>
              <p style={{ fontSize: 22, lineHeight: 1.45 }}>
                Connect brands with their audiences through effective, tailored strategies that drive real engagement and sustainable
                growth.
              </p>
            </div>
            <div style={{ gridColumn: '7 / span 6' }} className="rv">
              <p className="mono red" style={{ marginBottom: 14 }}>
                Our solutions
              </p>
              <p style={{ fontSize: 22, lineHeight: 1.45 }}>
                Tailored marketing that reaches people effectively, strengthens brand presence and delivers measurable, lasting results.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec env-deep">
        <div className="wrap grid" style={{ rowGap: 40 }}>
          <div style={{ gridColumn: '1 / span 4' }}>
            <p className="mono mute" style={{ marginBottom: 18 }}>
              Healthcare partners
            </p>
            <h2 className="d3">Doctors, clinics and medical brands across Saudi Arabia.</h2>
            <p style={{ marginTop: 28 }}>
              <Link to="/work" className="tlink">
                {'See their work '}
                <span className="arr"><Icon name="ne" /></span>
              </Link>
            </p>
          </div>
          <Img
            name="partners-health"
            className="partners-img rv"
            style={{ gridColumn: '6 / span 7' }}
            alt="Healthcare partner logos including Dr. Mohammed Balhareth, Dr. Abdulrahman Al-Saigh, Abdullah Almunifi, NeuSkin Clinic, Qawam and ReMedium KSA"
            loading="lazy"
            sizes="(max-width: 860px) 100vw, 58vw"
          />
        </div>
      </section>

      <FinalCta />
    </>
  );
}
