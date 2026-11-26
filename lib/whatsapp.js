import { content } from './content';
import { tr } from './i18n';

/** wa.me link to Mila Knight's WhatsApp with a prefilled message. */
export function waHref(tel, text) {
  const num = String(tel).replace(/\D/g, '');
  return `https://wa.me/${num}${text ? '?text=' + encodeURIComponent(text) : ''}`;
}

/**
 * Prefilled WhatsApp message for the page the visitor is on (path without the
 * /ar or /en prefix), so the first message already says what they were looking at.
 */
export function waMessage(pathname = '/', lang = 'en') {
  const t = tr(lang);
  const { getProject, getSector } = content(lang);
  const [n, r, o] = pathname.split('?')[0].split('/').filter(Boolean);
  const hi = t('Hi Mila Knight, ', 'مرحبًا ميلا نايت، ');

  if (!n) return hi + t("I'd like to know more about your services.", 'حاب أعرف أكثر عن خدماتكم.');
  if (n === 'services') return hi + t("I'd like to ask about your services and pricing.", 'حاب أستفسر عن خدماتكم والأسعار.');
  if (n === 'approach') return hi + t("I read about your approach and I'd like to book a call.", 'قريت عن منهجكم وحاب نحجز مكالمة.');
  if (n === 'contact') return hi + t("I'd like to book a 20-minute call.", 'حاب أحجز مكالمة 20 دقيقة.');
  if (n === 'privacy') return hi + t('I have a question about your privacy policy.', 'عندي سؤال عن سياسة الخصوصية.');
  if (n === 'playbook' || n === 'insights')
    return hi + (r ? t('I read one of your articles and I have a question.', 'قريت مقال من مقالاتكم وعندي سؤال.') : t('I have a question after reading your Playbook.', 'عندي سؤال بعد ما قريت دليل اللعب.'));
  if (n === 'work' && r === 'sector') {
    const s = getSector(o);
    return hi + (s ? t(`I saw your work in ${s.name} and I'd like to talk about my business.`, `شفت أعمالكم في ${s.name} وحاب أتكلم معكم عن مشروعي.`) : t("I saw your work and I'd like to talk about my business.", 'شفت أعمالكم وحاب أتكلم معكم عن مشروعي.'));
  }
  if (n === 'work' && r) {
    const p = getProject(r);
    return hi + (p ? t(`I saw your work with ${p.short} and I'd like something similar.`, `شفت شغلكم مع ${p.short} وحاب أسوي شي مشابه.`) : t("I saw one of your projects and I'd like something similar.", 'شفت أحد مشاريعكم وحاب أسوي شي مشابه.'));
  }
  if (n === 'work') return hi + t("I saw your work and I'd like to talk about my business.", 'شفت أعمالكم وحاب أتكلم معكم عن مشروعي.');
  return hi + t("I'd like to know more about your services.", 'حاب أعرف أكثر عن خدماتكم.');
}
