// Turns stored object keys into public URLs. The database only keeps keys, so
// moving from R2 to another bucket or domain is a single env change.
export const CDN_BASE = (process.env.CDN_BASE_URL || 'https://cdn.mila-knight.com').replace(/\/+$/, '');
const BASE = CDN_BASE;

export const cdnUrl = (key) => (key ? `${BASE}/${key.split('/').map(encodeURIComponent).join('/')}` : null);
