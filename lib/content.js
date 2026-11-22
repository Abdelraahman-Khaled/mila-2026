// Site content in the requested language: the English modules with the Arabic
// overlays (lib/*.ar.js) merged on top. Anything not translated stays English.
import * as data from './data';
import * as gameplan from './gameplan';
import * as clients from './clients';
import dataAr from './data.ar';
import gameplanAr from './gameplan.ar';
import clientsAr from './clients.ar';
import { overlay } from './i18n';

const SOURCES = [
  [data, dataAr],
  [gameplan, gameplanAr],
  [clients, clientsAr],
];

function build(lang) {
  const out = {};
  for (const [mod, ar] of SOURCES) {
    for (const [k, v] of Object.entries(mod)) {
      if (typeof v === 'function') continue;
      out[k] = lang === 'ar' && ar && k in ar ? overlay(v, ar[k]) : v;
    }
  }
  const find = (list, key) => (id) => list.find((x) => x[key] === id);
  out.getService = find(out.SERVICES, 'id');
  out.getSector = find(out.SECTORS, 'id');
  out.getProject = find(out.PROJECTS, 'slug');
  out.getArticle = find(out.ARTICLES, 'slug');
  return out;
}

const cache = {};
/** content('ar').PROJECTS, content('ar').getSector('msk'), ... */
export const content = (lang = 'en') => (cache[lang] ??= build(lang === 'ar' ? 'ar' : 'en'));
