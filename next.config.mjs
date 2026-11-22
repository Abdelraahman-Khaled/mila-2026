/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // AVIF first, WebP fallback: the optimizer re-encodes every image in
    // /public/mila-knight-images at the size the device actually needs.
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    // Work media is already compressed by the media worker (AVIF/WebP ladders),
    // so render it with <picture>/srcSet directly; this only allows next/image
    // as a fallback for CDN URLs.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.mila-knight.com' }],
  },
  async redirects() {
    // The original hash router also accepted /insights as an alias of /playbook.
    // Unprefixed sources land on English; proxy.js would otherwise add /en in a second hop.
    return [
      { source: '/insights', destination: '/en/playbook', permanent: true },
      { source: '/insights/:slug', destination: '/en/playbook/:slug', permanent: true },
      { source: '/:lang(en|ar)/insights', destination: '/:lang/playbook', permanent: true },
      { source: '/:lang(en|ar)/insights/:slug', destination: '/:lang/playbook/:slug', permanent: true },
      // The old site's blog (same posts and slugs, same blog API).
      { source: '/:lang(en|ar)/blog', destination: '/:lang/playbook', permanent: true },
      { source: '/:lang(en|ar)/blog/:slug', destination: '/:lang/playbook/:slug', permanent: true },
      // The Dr. Ahmed Alghamdi uploads belong to the Qawam case study.
      { source: '/work/dr-elghamdi', destination: '/en/work/qawam', permanent: true },
      { source: '/:lang(en|ar)/work/dr-elghamdi', destination: '/:lang/work/qawam', permanent: true },
    ];
  },
  async rewrites() {
    // Work media lives in a public bucket (Neon Object Storage). Serving it
    // through /media keeps URLs on the site's own domain and lets Vercel's
    // CDN cache each file (they're immutable), so the bucket is hit once.
    // MEDIA_ORIGIN = "<AWS_ENDPOINT_URL_S3>/<bucket>", e.g. https://…/work-media
    const origin = process.env.MEDIA_ORIGIN?.replace(/\/+$/, '');
    return origin ? [{ source: '/media/:path*', destination: `${origin}/:path*` }] : [];
  },
  async headers() {
    return [
      {
        source: '/mila-knight-images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
