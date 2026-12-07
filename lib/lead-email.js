import { esc } from './mail';

const RED = '#d6281f';
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

// wa.me needs an international number. A local Saudi 05xxxxxxxx becomes 9665xxxxxxxx.
const waNumber = (phone) => {
  let n = phone.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).replace(/\D/g, '').replace(/^00/, '');
  if (/^05\d{8}$/.test(n)) n = '966' + n.slice(1);
  return n;
};

/**
 * The internal lead email for the team (English, LTR): logo header, the lead's name,
 * one-tap call / WhatsApp / email, a details table and the plan the visitor saw.
 * `rows` is [[label, value], ...]; every value is escaped.
 */
export function leadEmailHtml({ lead, label, rows, time }) {
  const title = lead.name || lead.phone;
  const tel = lead.phone.replace(/[^\d+]/g, '');
  const btn = (href, text, primary) =>
    `<td style="padding:0 8px 8px 0;"><a href="${esc(href)}" style="display:inline-block;padding:12px 20px;font:700 14px/1 ${FONT};text-decoration:none;${
      primary ? `background:${RED};color:#ffffff;` : 'background:#ffffff;color:#100e0f;border:1px solid #d9d2cb;'
    }">${esc(text)}</a></td>`;
  const table = rows
    .map(
      ([k, v], i) =>
        `<tr style="background:${i % 2 ? '#ffffff' : '#faf7f4'};"><td width="34%" valign="top" style="padding:11px 14px;font:700 13px/1.5 ${FONT};color:#7a7173;">${esc(k)}</td><td valign="top" style="padding:11px 14px;font:400 15px/1.5 ${FONT};color:#100e0f;word-break:break-word;">${esc(v)}</td></tr>`,
    )
    .join('');
  const planDir = /[؀-ۿ]/.test(lead.plan || '') ? 'rtl' : 'ltr';

  return `<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(`New lead · ${title}`)}</title></head>
<body style="margin:0;padding:0;background:#f2eee9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2eee9;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" dir="ltr" style="width:100%;max-width:640px;background:#ffffff;text-align:left;">
  <tr><td style="background:#100e0f;padding:24px 32px;border-bottom:3px solid ${RED};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td align="left"><img src="cid:logo" width="150" height="37" alt="Mila Knight" style="display:block;border:0;width:150px;height:auto;"></td>
      <td align="right" style="font:700 11px/1 ${FONT};letter-spacing:.12em;color:#ffffff;"><span style="display:inline-block;padding:7px 12px;background:${RED};">NEW LEAD</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:32px 32px 8px;">
    <p style="margin:0 0 6px;font:700 12px/1.4 ${FONT};letter-spacing:.12em;text-transform:uppercase;color:${RED};">${esc(label)}</p>
    <h1 style="margin:0 0 6px;font:800 28px/1.25 ${FONT};color:#100e0f;">${esc(title)}</h1>
    <p style="margin:0 0 22px;font:400 13px/1.5 ${FONT};color:#7a7173;">${esc(time)}</p>
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      ${btn(`tel:${tel}`, 'Call now', true)}
      ${btn(`https://wa.me/${waNumber(lead.phone)}`, 'WhatsApp', false)}
      ${lead.email ? btn(`mailto:${lead.email}`, 'Email', false) : ''}
    </tr></table>
  </td></tr>
  <tr><td style="padding:16px 32px 8px;">
    <p style="margin:0 0 10px;font:700 13px/1.4 ${FONT};color:${RED};letter-spacing:.12em;text-transform:uppercase;font-size:12px;">Lead details</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ece7e2;">${table}</table>
  </td></tr>
  ${
    lead.plan
      ? `<tr><td style="padding:24px 32px 8px;">
    <p style="margin:0 0 10px;font:700 13px/1.4 ${FONT};color:${RED};letter-spacing:.12em;text-transform:uppercase;font-size:12px;">The plan they saw</p>
    <div dir="${planDir}" style="background:#faf7f4;border-left:3px solid ${RED};padding:18px 20px;font:400 14px/1.7 ${FONT};color:#2a2627;white-space:pre-wrap;text-align:${planDir === 'rtl' ? 'right' : 'left'};">${esc(lead.plan)}</div>
  </td></tr>`
      : ''
  }
  <tr><td style="padding:24px 32px 32px;font:400 13px/1.6 ${FONT};color:#7a7173;">
    ${lead.email ? 'Replying to this email goes straight to the lead.' : 'No email left. Reach them by phone or WhatsApp.'}
  </td></tr>
  <tr><td style="background:#100e0f;padding:16px 32px;font:400 12px/1.6 ${FONT};color:#9a9294;">Mila Knight · Website lead</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
