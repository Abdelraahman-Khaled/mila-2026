import { Cairo } from 'next/font/google';
import localFont from 'next/font/local';
import Shell from '@/components/Shell';
import Footer from '@/components/Footer';
import SiteJsonLd from '@/components/SiteJsonLd';
import { introScript } from '@/lib/intro.mjs';
import { notFound } from 'next/navigation';
import { routeMetadata } from '@/lib/routes';
import { LOCALES, dirOf, isLocale } from '@/lib/i18n';
import '../globals.css';

// All fonts are self-hosted (no request to Google, no render-blocking CSS).

// Nohemi (Rajesh Rajput, freeware incl. commercial use): the main font —
// body text, buttons, labels, tagline. Five real weights, so no fake bold;
// in-between values in the CSS (650, 750, 850) snap to the nearest file.
const nohemi = localFont({
  src: [
    { path: '../fonts/nohemi/Nohemi-Regular-BF6a4e01a26b011.ttf', weight: '100 400', style: 'normal' },
    { path: '../fonts/nohemi/Nohemi-Medium-BF6a4e01a26b011.ttf', weight: '500', style: 'normal' },
    { path: '../fonts/nohemi/Nohemi-SemiBold-BF6438cc588a48a.ttf', weight: '600', style: 'normal' },
    { path: '../fonts/nohemi/Nohemi-Bold-BF6438cc587b5b5.ttf', weight: '700', style: 'normal' },
    { path: '../fonts/nohemi/Nohemi-ExtraBold-BF6438cc5881baf.ttf', weight: '800 900', style: 'normal' },
  ],
  variable: '--font-nohemi',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

// Clash Display (Indian Type Foundry, ITF Free Font License): headings and big numbers.
const clash = localFont({
  src: '../fonts/clash-display/ClashDisplay-Variable.woff2',
  weight: '200 700',
  variable: '--font-clash',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

// Cairo: Arabic text (neither Nohemi nor Clash Display has Arabic glyphs).
// On the Arabic pages it is the main font for everything.
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-cairo',
  display: 'swap',
  preload: false,
});

// Only /en and /ar exist (proxy.js sends unprefixed URLs to one of them, Arabic by default;
// any other value hits notFound() below). No `dynamicParams = false` here: child pages
// inherit it, which would 404 every work project or article added after the build.
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    // Resolves every relative canonical / hreflang / OG URL in routeMetadata
    // against the production domain instead of the deployment URL.
    metadataBase: new URL(process.env.SITE_URL || 'https://mila-knight.com'),
    ...routeMetadata('/', lang),
    applicationName: lang === 'ar' ? 'ميلا نايت' : 'Mila Knight',
    formatDetection: { telephone: false },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#181617',
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const fonts = [nohemi, clash, cairo].map((f) => f.variable).join(' ');
  return (
    <html lang={lang} dir={dirOf(lang)} className={fonts} suppressHydrationWarning>
      <body>
        <SiteJsonLd lang={lang} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{'.intro{display:none}'}</style>
        </noscript>
        <Shell footer={<Footer />}>{children}</Shell>
      </body>
    </html>
  );
}
