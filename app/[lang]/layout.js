import { Cairo } from 'next/font/google';
import localFont from 'next/font/local';
import Shell from '@/components/Shell';
import Footer from '@/components/Footer';
import { introScript } from '@/components/motion/Intro';
import { routeMetadata } from '@/lib/routes';
import './globals.css';

// All fonts are self-hosted (no request to Google, no render-blocking CSS).

// Nohemi (Rajesh Rajput, freeware incl. commercial use): the main font —
// body text, buttons, labels, tagline. Five real weights, so no fake bold;
// in-between values in the CSS (650, 750, 850) snap to the nearest file.
const nohemi = localFont({
  src: [
    { path: './fonts/nohemi/Nohemi-Regular-BF6a4e01a26b011.ttf', weight: '100 400', style: 'normal' },
    { path: './fonts/nohemi/Nohemi-Medium-BF6a4e01a26b011.ttf', weight: '500', style: 'normal' },
    { path: './fonts/nohemi/Nohemi-SemiBold-BF6438cc588a48a.ttf', weight: '600', style: 'normal' },
    { path: './fonts/nohemi/Nohemi-Bold-BF6438cc587b5b5.ttf', weight: '700', style: 'normal' },
    { path: './fonts/nohemi/Nohemi-ExtraBold-BF6438cc5881baf.ttf', weight: '800 900', style: 'normal' },
  ],
  variable: '--font-nohemi',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

// Clash Display (Indian Type Foundry, ITF Free Font License): headings and big numbers.
const clash = localFont({
  src: './fonts/clash-display/ClashDisplay-Variable.woff2',
  weight: '200 700',
  variable: '--font-clash',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

// Cairo: Arabic text (neither Nohemi nor Clash Display has Arabic glyphs).
const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--font-cairo', display: 'swap', preload: false });

export const metadata = {
  ...routeMetadata('/'),
  applicationName: 'Mila Knight',
  formatDetection: { telephone: false },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#181617',
};

export default function RootLayout({ children }) {
  const fonts = [nohemi, clash, cairo].map((f) => f.variable).join(' ');
  return (
    <html lang="en" className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{'.intro{display:none}'}</style>
        </noscript>
      </head>
      <body>
        <Shell footer={<Footer />}>{children}</Shell>
      </body>
    </html>
  );
}
