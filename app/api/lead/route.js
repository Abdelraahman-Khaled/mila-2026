import nodemailer from 'nodemailer';
import { CONTACT } from '@/lib/data';

// POST /api/lead — a website lead (the free game plan, the contact page), emailed to the company inbox.
// The visitor never waits on this: the client fires it in the background and shows the plan right away.
//
// Env (Vercel → Settings → Environment Variables):
//   SMTP_USER   mailbox that sends, e.g. info@milaknights.com (Google Workspace)
//   SMTP_PASS   its Google "App password" (16 chars, needs 2-Step Verification on)
//   SMTP_HOST   default smtp.gmail.com      SMTP_PORT  default 465
//   LEAD_TO     where leads land, default CONTACT.email (comma-separated for several)
export const runtime = 'nodejs';

const clip = (v, n = 300) => String(v ?? '').trim().slice(0, n);
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const isPhone = (p) => {
  const digits = (p.match(/[\d٠-٩]/g) || []).length;
  return /^\+?[\d٠-٩\s()-]+$/.test(p) && digits >= 8 && digits <= 15;
};

export async function POST(request) {
  let d;
  try {
    d = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'bad-json' }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field. Pretend success for bots.
  if (d.website) return Response.json({ ok: true });

  const lead = {
    source: clip(d.source, 40) || 'website',
    name: clip(d.name, 120),
    phone: clip(d.phone, 40),
    email: clip(d.email, 160),
    company: clip(d.company, 160),
    business: clip(d.business, 160),
    need: clip(d.need, 160),
    stage: clip(d.stage, 160),
    page: clip(d.page, 300),
    lang: d.lang === 'en' ? 'en' : 'ar',
    plan: clip(d.plan, 8000),
  };
  if (!isPhone(lead.phone) || (lead.email && !isEmail(lead.email))) {
    return Response.json({ ok: false, error: 'invalid' }, { status: 400 });
  }

  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.error('[lead] SMTP_USER / SMTP_PASS not set — lead not emailed:', lead.phone, lead.email);
    return Response.json({ ok: false, error: 'not-configured' }, { status: 503 });
  }

  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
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
    console.error('[lead] send failed:', error?.message, '| lead:', lead.phone, lead.email);
    return Response.json({ ok: false, error: 'send-failed' }, { status: 502 });
  }
  return Response.json({ ok: true });
}
