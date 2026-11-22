import 'server-only';
import sanitizeHtml from 'sanitize-html';

// Editor HTML (Tiptap) is cleaned once, on save, so the site can render it as-is.
const OPTIONS = {
  allowedTags: [
    'p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'mark', 'span',
    'a', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'hr', 'img', 'figure', 'figcaption',
    'table', 'thead', 'tbody', 'tr', 'th', 'td', 'iframe', 'div',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'frameborder', 'allow', 'title'],
    td: ['colspan', 'rowspan'],
    th: ['colspan', 'rowspan'],
    '*': ['style', 'data-type', 'data-checked'],
    li: ['data-checked', 'data-type'],
    ul: ['data-type'],
  },
  allowedStyles: {
    '*': {
      'text-align': [/^(left|right|center|justify)$/],
      color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
      'background-color': [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
    },
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.tiktok.com'],
  // Editor headings start at h1; the article page already has the h1 title.
  transformTags: {
    h1: 'h2',
    a: (tag, attribs) => ({
      tagName: 'a',
      attribs: /^https?:/i.test(attribs.href || '')
        ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' }
        : attribs,
    }),
  },
};

export const cleanHtml = (html) => sanitizeHtml(String(html || ''), OPTIONS).trim();

/** Editor output for an empty document is "<p></p>"; treat that as empty. */
export const isEmptyHtml = (html) => !String(html || '').replace(/<[^>]*>/g, '').trim() && !/<(img|iframe)/i.test(html);

export const plainText = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
