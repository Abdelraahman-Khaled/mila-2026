import { createHash } from 'node:crypto';
import { introScript } from '../intro.mjs';

const introHash = createHash('sha256').update(introScript).digest('base64');
export const FRAME_HOSTS = ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.tiktok.com'];

export function contentSecurityPolicy({ nonce, development = process.env.NODE_ENV === 'development' } = {}) {
  // Next's static HTML contains inline hydration scripts. Articles are already
  // dynamic, so they can use a fresh nonce and block arbitrary inline scripts.
  const scripts = nonce
    ? `'self' 'nonce-${nonce}' 'sha256-${introHash}' 'strict-dynamic'`
    : "'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    `script-src ${scripts}${development ? " 'unsafe-eval'" : ''}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self'",
    `connect-src 'self'${development ? ' ws: wss:' : ''}`,
    "media-src 'self' https: blob:",
    `frame-src ${FRAME_HOSTS.map(host => `https://${host}`).join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export function securityHeaders() {
  return [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy() },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  ];
}
