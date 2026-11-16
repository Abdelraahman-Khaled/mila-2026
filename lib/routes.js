import { CONTACT, getArticle, getProject, getSector } from './data';

export const NAV = [
  ['/work', 'Work'],
  ['/services', 'Services'],
  ['/approach', 'Approach'],
  ['/playbook', 'Playbook'],
];

/**
 * Describes a path exactly like the original hash router did:
 * - key:   pages sharing a key keep their component state (e.g. /work and /work/sector/x)
 * - label: text shown on the page-transition wipe
 * - title / desc: document metadata
 */
export function describeRoute(pathname = '/') {
  const [n, r, o] = pathname.split('?')[0].split('/').filter(Boolean);

  if (!n)
    return {
      key: 'home',
      title: 'Mila Knight · Business is chess. We play the knight.',
      desc: 'Mila Knight is a marketing agency with a business mind. Real work for doctors, clinics and medical brands in Saudi Arabia.',
      label: 'Home',
    };
  if (n === 'services')
    return {
      key: 'services',
      title: 'Services by business problem · Mila Knight',
      desc: "Start with the problem: SEO, paid campaigns, web development, social, branding, video and AI chatbots, matched to what's actually wrong.",
      label: 'Services',
    };
  if (n === 'work' && r === 'sector') {
    const s = getSector(o);
    return {
      key: 'work',
      title: `${s ? s.name : 'Work'} · Mila Knight portfolio`,
      desc: `Mila Knight work in ${s ? s.name.toLowerCase() : 'healthcare'}.`,
      label: s ? s.name : 'Work',
    };
  }
  if (n === 'work' && r) {
    const p = getProject(r);
    return {
      key: 'case-' + r,
      // Unknown slugs may be database projects: their page sets its own metadata.
      title: p ? `${p.name} · Case study · Mila Knight` : undefined,
      desc: p ? p.summary : '',
      label: p ? p.short : 'Work',
    };
  }
  if (n === 'work')
    return {
      key: 'work',
      title: 'Games we have won · Work · Mila Knight',
      desc: 'Real healthcare projects by Mila Knight: websites, SEO, campaigns, social design and video.',
      label: 'Work',
    };
  if (n === 'approach')
    return {
      key: 'approach',
      title: 'Our approach · Mila Knight',
      desc: 'Marketing. With A Business Mind. How Mila Knight reads a business and finds the move that changes the outcome.',
      label: 'Approach',
    };
  if ((n === 'playbook' || n === 'insights') && r) {
    const a = getArticle(r);
    return {
      key: 'art-' + r,
      title: a ? `${a.title} · The Playbook · Mila Knight` : 'Not found',
      desc: a ? a.dek : '',
      label: 'Playbook',
    };
  }
  if (n === 'playbook' || n === 'insights')
    return {
      key: 'playbook',
      title: 'The Playbook · Mila Knight blog',
      desc: 'The Mila Knight blog: SEO, paid ads, branding, social and web, written for businesses that want results.',
      label: 'Playbook',
    };
  if (n === 'contact')
    return {
      key: 'contact',
      title: 'Contact · Mila Knight',
      desc: `Bring us the problem. ${CONTACT.email} · ${CONTACT.phone}`,
      label: 'Contact',
    };
  return { key: '404', title: 'Not found · Mila Knight', desc: '', label: '404' };
}

/** Next.js metadata object for a path. */
export function routeMetadata(pathname) {
  const { title, desc } = describeRoute(pathname);
  return { ...(title && { title }), ...(desc && { description: desc }) };
}
