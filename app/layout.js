import { Archivo, Cairo, IBM_Plex_Mono, Inter, Inter_Tight } from 'next/font/google';
import Shell from '@/components/Shell';
import Footer from '@/components/Footer';
import { introScript } from '@/components/motion/Intro';
import { routeMetadata } from '@/lib/routes';
import './globals.css';

// Self-hosted at build time (no request to Google, no render-blocking CSS),
// same families and weights the original loaded.
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' });
const interTight = Inter_Tight({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-inter-tight', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap' });
const archivo = Archivo({ subsets: ['latin'], weight: ['500', '800'], variable: '--font-archivo', display: 'swap', preload: false });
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
  const fonts = [inter, interTight, plexMono, archivo, cairo].map((f) => f.variable).join(' ');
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
