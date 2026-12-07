// Served at /robots.txt (proxy.js skips paths with an extension).
const SITE = (process.env.SITE_URL || 'https://mila-knight.com').replace(/\/+$/, '');

export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
