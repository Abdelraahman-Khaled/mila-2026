import { content } from './content';
import { localize, tr } from './i18n';

/** Main navigation: [path, English label, Arabic label]. */
export const NAV = [
  ['/work', 'Work', 'أعمالنا'],
  ['/services', 'Services', 'خدماتنا'],
  ['/approach', 'Approach', 'منهجنا'],
  ['/playbook', 'Playbook', 'دليل اللعب'],
];

/**
 * Describes a path (without the /ar prefix) like the original hash router did:
 * - key:   pages sharing a key keep their component state (e.g. /work and /work/sector/x)
 * - label: text shown on the page-transition wipe
 * - title / desc: document metadata
 */
export function describeRoute(pathname = '/', lang = 'en') {
  const t = tr(lang);
  const { CONTACT, getArticle, getProject, getSector } = content(lang);
  const brand = t('Mila Knight', 'ميلا نايت');
  const [n, r, o] = pathname.split('?')[0].split('/').filter(Boolean);

  if (!n)
    return {
      key: 'home',
      title: t('Mila Knight · Business is chess. We play the knight.', 'ميلا نايت · البزنس شطرنج. ونحن نلعب بالحصان.'),
      desc: t(
        'Mila Knight is a marketing agency with a business mind. Real work for doctors, clinics and medical brands in Saudi Arabia.',
        'ميلا نايت وكالة تسويق بعقلية بزنس. أعمال حقيقية لأطباء وعيادات وعلامات طبية في السعودية.',
      ),
      label: t('Home', 'الرئيسية'),
    };
  if (n === 'services')
    return {
      key: 'services',
      title: t('Services by business problem · Mila Knight', 'خدماتنا حسب مشكلة البزنس · ميلا نايت'),
      desc: t(
        "Start with the problem: SEO, paid campaigns, web development, social, branding, video and AI chatbots, matched to what's actually wrong.",
        'نبدأ من المشكلة: سيو، حملات مدفوعة، تطوير مواقع، سوشيال ميديا، هوية بصرية، فيديو وشات بوت بالذكاء الاصطناعي، حسب ما يحتاجه البزنس فعلاً.',
      ),
      label: t('Services', 'خدماتنا'),
    };
  if (n === 'work' && r === 'sector') {
    const s = getSector(o);
    return {
      key: 'work',
      title: `${s ? s.name : t('Work', 'أعمالنا')} · ${t('Mila Knight portfolio', 'أعمال ميلا نايت')}`,
      desc: t(`Mila Knight work in ${s ? s.name.toLowerCase() : 'healthcare'}.`, `أعمال ميلا نايت في ${s ? s.name : 'القطاع الصحي'}.`),
      label: s ? s.name : t('Work', 'أعمالنا'),
    };
  }
  if (n === 'work' && r) {
    const p = getProject(r);
    return {
      key: 'case-' + r,
      // Unknown slugs may be database projects: their page sets its own metadata.
      title: p ? `${p.name} · ${t('Case study', 'دراسة حالة')} · ${brand}` : undefined,
      desc: p ? p.summary : '',
      label: p ? p.short : t('Work', 'أعمالنا'),
    };
  }
  if (n === 'work')
    return {
      key: 'work',
      title: t('Games we have won · Work · Mila Knight', 'ألعاب كسبناها · أعمالنا · ميلا نايت'),
      desc: t(
        'Real healthcare projects by Mila Knight: websites, SEO, campaigns, social design and video.',
        'مشاريع حقيقية في القطاع الصحي من ميلا نايت: مواقع، سيو، حملات، تصاميم سوشيال وفيديو.',
      ),
      label: t('Work', 'أعمالنا'),
    };
  if (n === 'approach')
    return {
      key: 'approach',
      title: t('Our approach · Mila Knight', 'منهجنا · ميلا نايت'),
      desc: t(
        'Marketing. With A Business Mind. How Mila Knight reads a business and finds the move that changes the outcome.',
        'تسويق بعقلية بزنس. كيف تقرأ ميلا نايت البزنس وتجد النقلة اللي تغيّر النتيجة.',
      ),
      label: t('Approach', 'منهجنا'),
    };
  if ((n === 'playbook' || n === 'insights') && r) {
    const a = getArticle(r);
    return {
      key: 'art-' + r,
      // Posts come from the dashboard; their page sets its own metadata.
      title: a ? `${a.title} · ${t('Playbook', 'دليل اللعب')} · ${brand}` : undefined,
      desc: a ? a.dek : '',
      label: t('Playbook', 'دليل اللعب'),
    };
  }
  if (n === 'playbook' || n === 'insights')
    return {
      key: 'playbook',
      title: t('The Playbook · Mila Knight blog', 'دليل اللعب · مدونة ميلا نايت'),
      desc: t(
        'The Mila Knight blog: SEO, paid ads, branding, social and web, written for businesses that want results.',
        'مدونة ميلا نايت: سيو، إعلانات مدفوعة، هوية بصرية، سوشيال ميديا ومواقع، مكتوبة للبزنس اللي يبغى نتائج.',
      ),
      label: t('Playbook', 'دليل اللعب'),
    };
  if (n === 'privacy')
    return {
      key: 'privacy',
      title: t('Privacy policy · Mila Knight', 'سياسة الخصوصية · ميلا نايت'),
      desc: t('What Mila Knight collects through this website and how it is used.', 'البيانات اللي تجمعها ميلا نايت عبر الموقع وكيف تُستخدم.'),
      label: t('Privacy', 'الخصوصية'),
    };
  if (n === 'contact')
    return {
      key: 'contact',
      title: t('Contact · Mila Knight', 'تواصل معنا · ميلا نايت'),
      desc: `${t('Bring us the problem.', 'جيب لنا المشكلة.')} ${CONTACT.email} · ${CONTACT.phone}`,
      label: t('Contact', 'تواصل'),
    };
  return { key: '404', title: t('Not found · Mila Knight', 'الصفحة غير موجودة · ميلا نايت'), desc: '', label: '404' };
}

/** Next.js metadata object for a path, with the English/Arabic alternates. */
export function routeMetadata(pathname, lang = 'en') {
  const { title, desc } = describeRoute(pathname, lang);
  return {
    ...(title && { title }),
    ...(desc && { description: desc }),
    alternates: {
      canonical: localize(pathname, lang),
      languages: { en: localize(pathname, 'en'), ar: localize(pathname, 'ar'), 'x-default': localize(pathname, 'ar') },
    },
    // Link previews (WhatsApp, X, LinkedIn…): 1200×630 brand card per language in /public/og.
    // Relative URLs resolve against the deployment URL until metadataBase is set with the official domain.
    openGraph: {
      type: 'website',
      siteName: lang === 'ar' ? 'ميلا نايت' : 'Mila Knight',
      locale: lang === 'ar' ? 'ar_SA' : 'en_GB',
      url: localize(pathname, lang),
      ...(title && { title }),
      ...(desc && { description: desc }),
      images: [{ url: `/og/home-${lang === 'ar' ? 'ar' : 'en'}.jpg`, width: 1200, height: 630, alt: title || 'Mila Knight' }],
    },
    twitter: { card: 'summary_large_image', ...(title && { title }), ...(desc && { description: desc }) },
  };
}
