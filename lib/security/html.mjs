import sanitizeHtml from 'sanitize-html';
import { FRAME_HOSTS } from './headers.mjs';

// Scripts, SVG, forms, event handlers, srcdoc, IDs/names and arbitrary CSS
// never pass through. This runs on every read, including legacy API content.
const OPTIONS = {
  allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'mark', 'span', 'a', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'hr', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'iframe', 'div'],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height', 'loading', 'decoding'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'frameborder', 'allow', 'title', 'sandbox', 'referrerpolicy', 'loading'],
    td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan'],
    '*': ['style', 'data-type', 'data-checked'],
  },
  allowedStyles: {
    '*': {
      'text-align': [/^(left|right|center|justify)$/],
      color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
      'background-color': [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
    },
  },
  allowedSchemes: ['https', 'http', 'mailto', 'tel'],
  allowedSchemesByTag: { iframe: ['https'], img: ['https'] },
  allowProtocolRelative: false,
  allowedIframeHostnames: FRAME_HOSTS,
  allowIframeRelativeUrls: false,
  transformTags: {
    h1: 'h2',
    a: (tagName, attribs) => ({ tagName, attribs: {
      ...attribs,
      target: /^https?:/i.test(attribs.href || '') || attribs.target === '_blank' ? '_blank' : '_self',
      rel: 'noopener noreferrer',
    } }),
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy', decoding: 'async' } }),
    iframe: (tagName, attribs) => ({ tagName, attribs: {
      ...attribs,
      sandbox: 'allow-scripts allow-same-origin allow-presentation',
      allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen',
      referrerpolicy: 'strict-origin-when-cross-origin', loading: 'lazy',
      title: attribs.title || 'Embedded video',
    } }),
  },
  exclusiveFilter: frame => ['iframe', 'img'].includes(frame.tag) && !frame.attribs.src,
};

export const cleanHtml = html => sanitizeHtml(String(html || ''), OPTIONS).trim();
export const isEmptyHtml = html => !String(html || '').replace(/<[^>]*>/g, '').trim() && !/<(img|iframe)/i.test(html);
export const plainText = html => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

export function safeImageUrl(value) {
  if (typeof value !== 'string' || /[\s\\\u0000-\u001f\u007f]/.test(value)) return null;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
