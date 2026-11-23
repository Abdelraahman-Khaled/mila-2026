'use client';

import Link from './Link';
import Img from './Img';
import Tagline from './Tagline';
import { NAV } from '@/lib/routes';
import { useContent, useLang } from './lang';
import { tr } from '@/lib/i18n';

export default function Footer() {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT } = useContent();
  const links = [['/', 'Home', 'الرئيسية'], ...NAV, ['/contact', 'Contact', 'تواصل']];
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
              {t('Explore', 'تصفّح')}
            </p>
            {links.map(([to, en, ar]) => (
              <Link key={to} to={to}>
                {t(en, ar)}
              </Link>
            ))}
          </div>
          <div className="c3">
            <p className="mono" style={{ color: '#fff', marginBottom: 6 }}>
              {t('Talk', 'كلّمنا')}
            </p>
            <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>
            <a href={'tel:' + CONTACT.tel}>
              <bdi dir="ltr">{CONTACT.phone}</bdi>
            </a>
            <span style={{ color: 'var(--mute-d)' }}>{CONTACT.base}</span>
          </div>
        </div>
        <div className="legal mono">
          <span>{t('© Mila Knight', '© ميلا نايت')}</span>
        </div>
      </div>
    </footer>
  );
}
