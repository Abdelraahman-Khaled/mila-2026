// Languages, localized paths and the translation helpers shared by server and client code.
//
// Both languages carry their prefix in the URL: /en/work and /ar/work.
// Every page sits under app/[lang] and receives `lang` as a route param;
// proxy.js redirects unprefixed URLs (/work) to /ar/work, or /en/work for English browsers.

export const LOCALES = ['en', 'ar'];
export const DEFAULT_LOCALE = 'ar';
export const isLocale = (l) => LOCALES.includes(l);
export const dirOf = (lang) => (lang === 'ar' ? 'rtl' : 'ltr');

/** "/work" + "ar" -> "/ar/work", "/work" + "en" -> "/en/work". Already-prefixed paths stay as they are. */
export function localize(path, lang) {
  if (!path?.startsWith('/') || /^\/(en|ar)(\/|$|[?#])/.test(path)) return path;
  const prefix = lang === 'ar' ? '/ar' : '/en';
  return path === '/' ? prefix : prefix + path;
}

/** "/ar/work" -> { lang: "ar", path: "/work" }; "/work" -> { lang: DEFAULT_LOCALE, path: "/work" }. */
export function splitLocale(pathname = '/') {
  if (pathname === '/ar' || pathname.startsWith('/ar/')) return { lang: 'ar', path: pathname.slice(3) || '/' };
  if (pathname === '/en' || pathname.startsWith('/en/')) return { lang: 'en', path: pathname.slice(3) || '/' };
  return { lang: DEFAULT_LOCALE, path: pathname };
}

/** Inline translation: const t = tr(lang); t('Work', 'أعمالنا'). */
export const tr = (lang) => (en, ar) => (lang === 'ar' && ar != null ? ar : en);

// Database project categories (the top-level folder names).
const CATEGORIES_AR = {
  Branding: 'الهوية البصرية',
  'F&B': 'الأغذية والمشروبات',
  Financial: 'الخدمات المالية',
  FMCG: 'السلع الاستهلاكية',
  Furniture: 'الأثاث',
  Interiors: 'التصميم الداخلي',
  Medical: 'القطاع الطبي',
  Tech: 'التقنية',
};
/** Work categories (English keys as stored in the database). */
export const CATEGORIES = Object.keys(CATEGORIES_AR);
export const categoryName = (lang, cat) => (lang === 'ar' && CATEGORIES_AR[cat]) || cat;

/**
 * Number + noun in either language.
 * en: [one, many]  e.g. ['game', 'games']
 * ar: [one, two, few (3–10), many (11+)]  e.g. ['لعبة واحدة', 'لعبتان', 'ألعاب', 'لعبة']
 * Arabic one/two are full phrases (no number shown); few/many follow the number.
 */
export function plural(lang, n, en, ar) {
  if (lang !== 'ar') return `${n} ${n === 1 ? en[0] : en[1]}`;
  if (n === 1) return ar[0];
  if (n === 2) return ar[1];
  return `${n} ${n >= 3 && n <= 10 ? ar[2] : ar[3]}`;
}

/**
 * Deep-merges a translation overlay onto English content.
 * - objects: merged key by key
 * - arrays of items with `id` or `slug`: the overlay is an object keyed by that id/slug
 * - other arrays: the overlay is an array merged by index (null/undefined keeps the English item)
 * Anything the overlay leaves out stays English.
 */
export function overlay(base, ar) {
  if (ar == null) return base;
  if (Array.isArray(base)) {
    const keyOf = (item) => item && typeof item === 'object' && (item.slug ?? item.id);
    if (!Array.isArray(ar) && base.some((item) => keyOf(item) != null)) {
      return base.map((item) => {
        const k = keyOf(item);
        return k != null && k in ar ? overlay(item, ar[k]) : item;
      });
    }
    if (Array.isArray(ar)) return base.map((item, i) => (ar[i] == null ? item : overlay(item, ar[i])));
    return base;
  }
  if (base && typeof base === 'object') {
    if (typeof ar !== 'object') return base;
    const out = { ...base };
    for (const k of Object.keys(ar)) out[k] = k in base ? overlay(base[k], ar[k]) : ar[k];
    return out;
  }
  return ar;
}
