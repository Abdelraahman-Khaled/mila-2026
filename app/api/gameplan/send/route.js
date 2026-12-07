import { content } from '@/lib/content';
import { gamePlanEmail } from '@/lib/gameplan-text';
import { logoAttachments, smtpTransport } from '@/lib/mail';
import { boundedJson, createRateLimiter, privateJson, rejectCrossSite, RequestError } from '@/lib/security/requests.mjs';

// POST /api/gameplan/send — emails the visitor their own game plan.
// The body is rebuilt here from the plan ids: the client cannot choose the text,
// so this can't be used to send arbitrary mail from the company inbox.
export const runtime = 'nodejs';

const limit = createRateLimiter();
const FIELDS = ['lang', 'need', 'stage', 'name', 'email', 'website'];
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
// The name is echoed into the email: keep it short and link-free.
const cleanName = (v) => {
  const n = String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  return /[@/\\]|www\.|\.[a-z]{2,}\b/i.test(n) ? '' : n;
};

const mask = (e) => e.replace(/^(.).*(@.*)$/, '$1***$2');
const reject = (error, status, why = '', headers) => {
  console.warn(`[gameplan] rejected ${status} ${error}${why ? ' · ' + why : ''}`);
  return privateJson({ ok: false, error }, status, headers);
};

export async function POST(request) {
  if (rejectCrossSite(request)) return reject('forbidden-origin', 403, request.headers.get('origin'));
  let d;
  try {
    d = await boundedJson(request, 4 * 1024);
  } catch (error) {
    return reject(error instanceof RequestError ? error.message : 'bad-json', error instanceof RequestError ? error.status : 400);
  }
  if (FIELDS.some((key) => d[key] !== undefined && typeof d[key] !== 'string')) return reject('invalid-types', 400);
  if (d.website) {
    console.warn('[gameplan] honeypot filled, not sent (browser autofill?)');
    return privateJson({ ok: true }, 200);
  }

  const lang = d.lang === 'ar' ? 'ar' : 'en';
  const email = String(d.email || '').trim().slice(0, 160);
  const c = content(lang);
  if (!isEmail(email) || !Object.hasOwn(c.GP_PLANS, d.need) || !Object.hasOwn(c.GP_STAGE_LINES, d.stage)) {
    return reject('invalid', 400, `email=${isEmail(email)} need=${d.need} stage=${d.stage}`);
  }

  for (const [key, count] of [[`to:${email.toLowerCase()}`, 3], ['all', 40]]) {
    const r = limit(key, count, 10 * 60 * 1000);
    if (!r.allowed) return reject('rate-limited', 429, `${key.startsWith('to:') ? mask(email) : key} retry in ${r.retryAfter}s`, { 'Retry-After': String(r.retryAfter) });
  }

  const transport = smtpTransport();
  if (!transport) {
    console.error('[gameplan] SMTP credentials not configured');
    return privateJson({ ok: false, error: 'not-configured' }, 503);
  }

  const { subject, text, html } = gamePlanEmail({ lang, c, need: d.need, stage: d.stage, name: cleanName(d.name) });
  const attachments = await logoAttachments();
  try {
    const info = await transport.sendMail({
      from: { name: 'Mila Knight', address: process.env.SMTP_USER },
      to: email,
      replyTo: c.CONTACT.email,
      subject,
      text,
      html,
      attachments,
    });
    // What the mail server said, so a "sent but never arrived" can be traced in the logs.
    console.log('[gameplan] sent to', mask(email), info.messageId, info.response);
  } catch (error) {
    console.error('[gameplan] send failed:', error?.code || 'SMTP_ERROR', error?.responseCode || '');
    return privateJson({ ok: false, error: 'send-failed' }, 502);
  } finally {
    transport.close();
  }
  return privateJson({ ok: true }, 200);
}
