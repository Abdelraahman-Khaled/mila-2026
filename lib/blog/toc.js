import { plainText } from './sanitize';

// Gives every <h2> in the article an id and returns the list for the
// sidebar's table of contents. Runs after sanitizing (which strips ids).

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

export function addHeadingIds(sections) {
  const toc = [];
  const used = new Set();
  const out = sections.map((s) => {
    if (!s.html) return s;
    const html = s.html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (match, attrs = '', inner) => {
      const title = plainText(inner);
      if (!title) return match;
      let id = slugify(title) || `section-${toc.length + 1}`;
      for (let n = 2; used.has(id); n++) id = `${slugify(title)}-${n}`;
      used.add(id);
      toc.push({ id, title });
      return `<h2${attrs} id="${id}">${inner}</h2>`;
    });
    return { ...s, html };
  });
  return { sections: out, toc };
}
