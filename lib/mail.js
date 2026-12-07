import nodemailer from 'nodemailer';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

/** HTML-escape a value for email templates. */
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

// The logo, attached inline as cid:logo (read here because the transport disables file access).
let logoBuf;
export async function logoAttachments() {
  logoBuf ??= await readFile(path.join(process.cwd(), 'public/mila-knight-images/10_672x166.png')).catch((e) => {
    console.error('[mail] logo missing:', e?.code);
    return null;
  });
  return logoBuf ? [{ filename: 'mila-knight.png', content: logoBuf, cid: 'logo', contentDisposition: 'inline' }] : [];
}

// SMTP transport from env (SMTP_USER, SMTP_PASS, SMTP_HOST, SMTP_PORT). Null when not configured.
export function smtpTransport() {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return null;
  const port = Number(process.env.SMTP_PORT) || 465;
  return nodemailer.createTransport({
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
}
