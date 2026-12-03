'use client';

import NextLink from 'next/link';
import { useNav } from './nav';
import { localize } from '@/lib/i18n';

/**
 * Internal link. Real hrefs (crawlable, prefetched by Next.js), but a plain
 * click runs the site's page-wipe transition instead of an instant swap.
 * `to` is the unprefixed path (/work); it gets the page's language prefix (/en/work, /ar/work).
 * `hrefLang` forces a language (used by the language switcher).
 * `current`: true = exact match, string = prefix match (for aria-current).
 */
export default function Link({ to, children, className, style, label, current, hrefLang, ...rest }) {
  const { go, path, lang } = useNav();
  const href = localize(to, hrefLang || lang);
  const isCurrent = current && (current === true ? path === to : path.startsWith(current));
  // CSP is document-scoped. Enter an article through a document request so its
  // fresh nonce policy applies even when coming from a statically cached page.
  if (/^\/(en|ar)\/playbook\//.test(href)) {
    return (
      <a {...rest} href={href} hrefLang={hrefLang} className={className} style={style} aria-label={label} aria-current={isCurrent ? 'page' : undefined}>
        {children}
      </a>
    );
  }
  return (
    <NextLink
      {...rest}
      href={href}
      hrefLang={hrefLang}
      className={className}
      style={style}
      aria-label={label}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        go(href, { raw: true });
      }}
    >
      {children}
    </NextLink>
  );
}
