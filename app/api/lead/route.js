import nodemailer from 'nodemailer';
import { CONTACT } from '@/lib/data';
import { createHash } from 'node:crypto';
import { boundedJson, createRateLimiter, privateJson, rejectCrossSite, RequestError } from '@/lib/security/requests.mjs';

// POST /api/lead — a website lead (the free game plan, the contact page), emailed to the company inbox.
// The visitor never waits on this: the client fires it in the background and shows the plan right away.
//
// Env (Vercel → Settings → Environment Variables):
//   SMTP_USER   mailbox that sends, e.g. info@milaknights.com (Google Workspace)
//   SMTP_PASS   its Google "App password" (16 chars, needs 2-Step Verification on)
//   SMTP_HOST   default smtp.gmail.com      SMTP_PORT  default 465
//   LEAD_TO     where leads land, default CONTACT.email (comma-separated for several)
export const runtime = 'nodejs';

const clip = (v, n = 300) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const limit = createRateLimiter();
const FIELDS = ['source', 'name', 'phone', 'email', 'company', 'business', 'need', 'stage', 'page', 'lang', 'plan', 'website'];
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const isPhone = (p) => {
  const digits = (p.match(/[\d٠-٩]/g) || []).length;
  return /^\+?[\d٠-٩\s()-]+$/.test(p) && digits >= 8 && digits <= 15;
};

export async function POST(request) {
  if (rejectCrossSite(request)) return privateJson({ ok: false, error: 'forbidden-origin' }, 403);
  let d;
  try {
    d = await boundedJson(request);
  } catch (error) {
    return privateJson({ ok: false, error: error instanceof RequestError ? error.message : 'bad-json' }, error instanceof RequestError ? error.status : 400);
  }
  if (FIELDS.some(key => d[key] !== undefined && typeof d[key] !== 'string')) {
    return privateJson({ ok: false, error: 'invalid' }, 400);
  }

  // Honeypot: real visitors never see or fill this field. Pretend success for bots.
  if (d.website) return privateJson({ ok: true }, 200);

  const lead = {
    source: ['contact', 'gameplan'].includes(d.source) ? d.source : 'website',
    name: clip(d.name, 120),
    phone: clip(d.phone, 40),
    email: clip(d.email, 160),
    company: clip(d.company, 160),
    business: clip(d.business, 160),
    need: clip(d.need, 160),
    stage: clip(d.stage, 160),
    page: clip(d.page, 300),
    lang: d.lang === 'en' ? 'en' : 'ar',
    plan: String(d.plan || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, 8000),
  };
  if (!isPhone(lead.phone) || (lead.email && !isEmail(lead.email))) {
    return privateJson({ ok: false, error: 'invalid' }, 400);
  }

  // Normalize Arabic/Latin digits before limiting, so formatting cannot bypass it.
  const digits = lead.phone.replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632)).replace(/\D/g, '').replace(/^00/, '');
  const phoneKey = createHash('sha256').update(digits).digest('hex');
  for (const [key, count] of [[`phone:${phoneKey}`, 3], ['all-leads', 60]]) {
    const result = limit(key, count, 10 * 60 * 1000);
    if (!result.allowed) return privateJson({ ok: false, error: 'rate-limited' }, 429, { 'Retry-After': String(result.retryAfter) });
  }

  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.error('[lead] SMTP credentials not configured');
    return privateJson({ ok: false, error: 'not-configured' }, 503);
  }

  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const label = { gameplan: 'الخطة المجانية', contact: 'صفحة التواصل' }[lead.source] || lead.source;
  const rows = [
    ['المصدر', label],
    ['الاسم', lead.name || '—'],
    ['الجوال', lead.phone],
    ['الإيميل', lead.email || '—'],
    ['اسم البزنس', lead.company || '—'],
    ['نوع البزنس', lead.business || '—'],
    ['المشكلة / الاحتياج', lead.need || '—'],
    ['المرحلة', lead.stage || '—'],
    ['لغة الموقع', lead.lang],
    ['الصفحة', lead.page || '—'],
    ['الوقت', new Date().toLocaleString('en-GB', { timeZone: 'Asia/Riyadh' }) + ' (الرياض)'],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + (lead.plan ? `\n\n— نص الطلب كما شافه الزائر —\n\n${lead.plan}` : '');

  try {
    await transport.sendMail({
      from: { name: 'Mila Knight Website', address: SMTP_USER },
      to: process.env.LEAD_TO || CONTACT.email,
      replyTo: lead.email || undefined,
      subject: `ليد جديد · ${label} · ${lead.name || lead.phone}`,
      text,
    });
  } catch (error) {
    console.error('[lead] send failed:', error?.code || 'SMTP_ERROR', error?.responseCode || '');
    return privateJson({ ok: false, error: 'send-failed' }, 502);
  } finally {
    transport.close();
  }
  return privateJson({ ok: true }, 200);
}
