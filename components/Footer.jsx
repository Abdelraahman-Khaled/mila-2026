'use client';

import Link from './Link';
import Img from './Img';
import Tagline from './Tagline';
import SocialIcon from './SocialIcon';
import { NAV } from '@/lib/routes';
import { useContent, useLang } from './lang';
import { tr } from '@/lib/i18n';

export default function Footer() {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT, SOCIAL } = useContent();
  const links = [['/', 'Home', 'الرئيسية'], ...NAV, ['/contact', 'Contact', 'تواصل']];
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="grid">
          <div className="c1">
            <Img name="logo-light" alt="Mila Knight" loading="lazy" style={{ height: 40, width: 'auto', marginBottom: 22 }} />
            <Tagline />
            <ul className="ft-social" aria-label={t('Mila Knight on social media', 'ميلا نايت على السوشيال ميديا')}>
              {SOCIAL.map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
                    <SocialIcon name={name} />
                  </a>
                </li>
              ))}
            </ul>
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
            <a href={CONTACT.map} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--mute-d)' }} title={t('Open in Google Maps', 'افتح في خرائط جوجل')}>
              {CONTACT.address}
            </a>
          </div>
        </div>
        <div className="legal mono">
          <span>{t('© Mila Knight', '© ميلا نايت')}</span>
          <span>
            {t('CR no. ', 'رقم السجل التجاري: ')}
            <bdi dir="ltr">{CONTACT.cr}</bdi>
          </span>
          <span>
            {t('VAT no. ', 'رقم التسجيل الضريبي: ')}
            <bdi dir="ltr">{CONTACT.vat}</bdi>
          </span>
          <Link to="/privacy">{t('Privacy policy', 'سياسة الخصوصية')}</Link>
        </div>
      </div>
    </footer>
  );
}
