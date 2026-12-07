import { tr } from './i18n';

/**
 * The plan as an email to the visitor: { subject, text, html }. The HTML is branded
 * (logo via cid:logo); the text part is the plain fallback.
 */
export function gamePlanEmail({ lang, c, need, stage, name = '' }) {
  const g = c.GP_PLANS[need];
  const stageLine = c.GP_STAGE_LINES[stage];
  if (!g || !stageLine) return null;
  const t = tr(lang);
  const nm = name.trim();
  const subject = nm
    ? t(`${nm}, here's the plan we put together for you`, `${nm}، هذي الخطة اللي جهزناها لك`)
    : t("Here's the plan we put together for you", 'هذي الخطة اللي جهزناها لك');
  const text = [
    nm ? t(`Hi ${nm},`, `هلا ${nm}،`) : t('Hi,', 'هلا،'),
    '',
    t(
      "Thanks for filling in the game plan on our site. Here's what we'd do in your place, as promised.",
      'شكراً إنك عبيت خطة اللعب في موقعنا. هذي الخطة اللي نشتغل عليها لو كنا مكانك، زي ما وعدناك.',
    ),
    '',
    t('Where you stand', 'وين أنت الحين'),
    `${g.read} ${stageLine}`,
    '',
    t('What we would do in the first 30 days', 'وش بنسوي في أول 30 يوم'),
    ...g.moves.map((m, i) => `${i + 1}. ${m}`),
    '',
    t('What we would measure', 'وش بنقيس'),
    ...g.kpis.map((k) => `- ${k}`),
    '',
    t('Services involved', 'الخدمات'),
    g.services.map((s) => c.getService(s)?.name || s).join(', '),
    '',
    t('Something similar we did', 'شغل مشابه سويناه'),
    g.proof.line,
    '',
    t(
      'If you want to talk it through, just reply to this email and we will set up a short call.',
      'لو حاب نتكلم فيها، رد على هذا الإيميل ونرتب مكالمة قصيرة.',
    ),
    '',
    t('Best,', 'تحياتنا،'),
    t('The Mila Knight team', 'فريق ميلا نايت'),
  ].join('\n');

  // Branded HTML: table layout + inline styles (what email clients reliably render).
  // `cid:logo` is the logo attached inline by the route. Every value is escaped.
  const rtl = lang === 'ar';
  const dir = rtl ? 'rtl' : 'ltr';
  const align = rtl ? 'right' : 'left';
  const RED = '#d6281f';
  const font = rtl ? "Tahoma,Arial,sans-serif" : "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const label = (s) =>
    `<p style="margin:0 0 10px;font:700 12px/1.4 ${font};letter-spacing:${rtl ? '0' : '.12em'};text-transform:uppercase;color:${RED}">${esc(s)}</p>`;
  const block = (inner, last = false) =>
    `<tr><td style="padding:24px 0;${last ? '' : 'border-bottom:1px solid #ece7e2;'}">${inner}</td></tr>`;
  const list = (items, ordered) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${items
      .map(
        (it, i) =>
          `<tr><td valign="top" width="28" style="padding:5px 0;font:700 15px/1.55 ${font};color:${RED}">${ordered ? i + 1 + '.' : '&#8226;'}</td><td style="padding:5px 0;font:400 15px/1.55 ${font};color:#2a2627">${esc(it)}</td></tr>`,
      )
      .join('')}</table>`;
  const chips = g.services
    .map(
      (s) =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:6px 12px;border:1px solid #d9d2cb;font:600 13px/1 ${font};color:#1a1718">${esc(c.getService(s)?.name || s)}</span>`,
    )
    .join('');
  const p = (s, extra = '') => `<p style="margin:0;font:400 16px/1.6 ${font};color:#2a2627;${extra}">${esc(s)}</p>`;
  const replySubject = encodeURIComponent(t('About my game plan', 'بخصوص خطة اللعب'));

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f2eee9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2eee9;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" dir="${dir}" style="width:100%;max-width:600px;background:#ffffff;text-align:${align};">
  <tr><td style="background:#100e0f;padding:28px 36px;border-bottom:3px solid ${RED};">
    <img src="cid:logo" width="168" height="42" alt="Mila Knight" style="display:block;border:0;width:168px;height:auto;">
  </td></tr>
  <tr><td style="padding:36px 36px 8px;">
    <p style="margin:0 0 6px;font:700 12px/1.4 ${font};letter-spacing:${rtl ? '0' : '.12em'};text-transform:uppercase;color:${RED}">${esc(t('Your game plan', 'خطة لعبك'))}</p>
    <h1 style="margin:0 0 18px;font:800 28px/1.2 ${font};color:#100e0f;">${esc(nm ? t(`${nm}, here's your move.`, `${nm}، هذي نقلتك.`) : t("Here's your move.", 'هذي نقلتك.'))}</h1>
    ${p(t("Thanks for filling in the game plan on our site. Here's what we'd do in your place, as promised.", 'شكراً إنك عبيت خطة اللعب في موقعنا. هذي الخطة اللي نشتغل عليها لو كنا مكانك، زي ما وعدناك.'), 'color:#5b5456;')}
  </td></tr>
  <tr><td style="padding:0 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${block(label(t('Where you stand', 'وين أنت الحين')) + `<p style="margin:0 0 8px;font:700 19px/1.4 ${font};color:#100e0f;">${esc(g.read)}</p>` + p(stageLine, 'color:#5b5456;font-size:15px;'))}
    ${block(label(t('First 30 days', 'أول 30 يوم')) + list(g.moves, true))}
    ${block(label(t('What we will measure', 'وش بنقيس')) + list(g.kpis, false))}
    ${block(label(t('Services involved', 'الخدمات')) + chips)}
    ${block(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="background:#faf7f4;border-${align}:3px solid ${RED};padding:18px 20px;">${label(t('Proof on the board', 'دليل على الرقعة'))}<p style="margin:0;font:700 17px/1.45 ${font};color:#100e0f;">${esc(g.proof.line)}</p></td></tr></table>`, true)}
  </table></td></tr>
  <tr><td style="padding:8px 36px 36px;">
    ${p(t('Want to talk it through? Reply to this email and we will set up a short call.', 'حاب نتكلم فيها؟ رد على هذا الإيميل ونرتب مكالمة قصيرة.'))}
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0 26px;"><tr><td style="background:${RED};">
      <a href="mailto:${esc(c.CONTACT.email)}?subject=${replySubject}" style="display:inline-block;padding:14px 26px;font:700 14px/1 ${font};letter-spacing:${rtl ? '0' : '.06em'};color:#ffffff;text-decoration:none;">${esc(t('Reply to talk it through', 'رد علينا ونتكلم'))}</a>
    </td></tr></table>
    ${p(t('Best,', 'تحياتنا،'))}
    ${p(t('The Mila Knight team', 'فريق ميلا نايت'), 'font-weight:700;')}
  </td></tr>
  <tr><td style="background:#100e0f;padding:18px 36px;font:400 12px/1.6 ${font};color:#9a9294;">
    Mila Knight · ${esc(c.CONTACT.email)}
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { subject, text, html };
}

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/**
 * The written game plan as plain text. Shared by the page (copy / WhatsApp / lead)
 * and /api/gameplan/send, which rebuilds it from ids so the email body is never client text.
 * `c` is content(lang); `contact` adds the visitor's phone/email lines (for the company copy).
 */
export function gamePlanText({ lang, c, need, stage, name = '', phone, email, contact = true }) {
  const g = c.GP_PLANS[need];
  const stageLine = c.GP_STAGE_LINES[stage];
  if (!g || !stageLine) return '';
  const t = tr(lang);
  const nm = name.trim();
  return [
    t(`Your Mila Knight game plan${nm ? ', ' + nm : ''}`, `خطة لعبك من ميلا نايت${nm ? '، ' + nm : ''}`),
    '',
    // Contact details first, so the copy that reaches Mila Knight is a usable lead.
    ...(contact
      ? [...(nm ? [`${t('Name', 'الاسم')}: ${nm}`] : []), `${t('Phone', 'الجوال')}: ${(phone || '').trim()}`, `${t('Email', 'الإيميل')}: ${(email || '').trim()}`, '']
      : []),
    t('THE BOARD', 'الرقعة'),
    `${g.read} ${stageLine}`,
    '',
    t('OUR OPENING MOVES (FIRST 30 DAYS)', 'نقلاتنا الافتتاحية (أول 30 يوم)'),
    ...g.moves.map((m, i) => `${i + 1}. ${m}`),
    '',
    t("THE SERVICES WE'D PLAY", 'الخدمات اللي نلعبها'),
    g.services.map((s) => c.getService(s)?.name || s).join(' · '),
    '',
    t("WHAT WE'LL MEASURE", 'وش بنقيس'),
    ...g.kpis.map((k) => `- ${k}`),
    '',
    t('PROOF ON THE BOARD', 'دليل على الرقعة'),
    g.proof.line,
    '',
    t('NEXT MOVE', 'النقلة الجاية'),
    t(
      `Reply to this email or write to ${c.CONTACT.email} and we'll book a 20-minute call.`,
      `رد على هذا الإيميل أو راسلنا على ${c.CONTACT.email} ونحجز مكالمة 20 دقيقة.`,
    ),
    '',
    t('Mila Knight · Marketing. With A Business Mind.', 'ميلا نايت · تسويق. بعقلية بزنس.'),
  ].join('\n');
}
