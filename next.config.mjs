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
    return [
      { source: '/insights', destination: '/playbook', permanent: true },
      { source: '/insights/:slug', destination: '/playbook/:slug', permanent: true },
    ];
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
