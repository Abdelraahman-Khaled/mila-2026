import { CONTACT, SOCIAL } from '@/lib/data';
import { describeRoute } from '@/lib/routes';

// Site-wide structured data, rendered once per page from app/[lang]/layout.js.
// The old site declared the same business under this @id (…/#business), so
// search engines carry the entity over instead of meeting a stranger.
const SITE = (process.env.SITE_URL || 'https://mila-knight.com').replace(/\/+$/, '');

export default function SiteJsonLd({ lang = 'en' }) {
  const ar = lang === 'ar';
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE}/#business`,
        name: ar ? 'ميلا نايت' : 'Mila Knight',
        alternateName: ar ? 'Mila Knight' : 'ميلا نايت',
        description: describeRoute('/', lang).desc,
        url: `${SITE}/`,
        image: `${SITE}/og/home-${ar ? 'ar' : 'en'}.jpg`,
        telephone: CONTACT.tel,
        email: CONTACT.email,
        vatID: CONTACT.vat,
        address: {
          '@type': 'PostalAddress',
          streetAddress: ar ? 'العليا' : 'Olaya',
          addressLocality: ar ? 'الرياض' : 'Riyadh',
          addressCountry: 'SA',
        },
        // CONTACT.markets
        areaServed: ['SA', 'AE', 'GB', 'SY'],
        sameAs: SOCIAL.map(([, url]) => url),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: ar ? 'ميلا نايت' : 'Mila Knight',
        inLanguage: ar ? 'ar' : 'en',
        publisher: { '@id': `${SITE}/#business` },
      },
    ],
  };
  // "<" is escaped so content can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
