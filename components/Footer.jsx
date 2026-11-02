import Link from './Link';
import Img from './Img';
import Tagline from './Tagline';
import { CONTACT, PROJECTS } from '@/lib/data';
import { NAV } from '@/lib/routes';

export default function Footer() {
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="grid">
          <div className="c1">
            <Img name="logo-light" alt="Mila Knight" loading="lazy" style={{ height: 40, width: 'auto', marginBottom: 22 }} />
            <Tagline />
          </div>
          <div className="c2">
            <p className="mono" style={{ color: '#fff', marginBottom: 6 }}>
              Explore
            </p>
            {[['/', 'Home'], ...NAV, ['/contact', 'Contact']].map(([to, text]) => (
              <Link key={to} to={to}>
                {text}
              </Link>
            ))}
          </div>
          <div className="c3">
            <p className="mono" style={{ color: '#fff', marginBottom: 6 }}>
              Talk
            </p>
            <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>
            <a href={'tel:' + CONTACT.tel}>{CONTACT.phone}</a>
            <span style={{ color: 'var(--mute-d)' }}>{CONTACT.base}</span>
          </div>
        </div>
        <div className="legal mono">
          <span>© Mila Knight</span>
          <span>
            {'Prototype · '}
            {PROJECTS.length}
            {' real healthcare cases · insights are sample content'}
          </span>
        </div>
      </div>
    </footer>
  );
}
