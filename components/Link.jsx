'use client';

import NextLink from 'next/link';
import { useNav } from './nav';

/**
 * Internal link. Real hrefs (crawlable, prefetched by Next.js), but a plain
 * click runs the site's page-wipe transition instead of an instant swap.
 * `current`: true = exact match, string = prefix match (for aria-current).
 */
export default function Link({ to, children, className, style, label, current, ...rest }) {
  const { go, path } = useNav();
  const isCurrent = current && (current === true ? path === to : path.startsWith(current));
  return (
    <NextLink
      {...rest}
      href={to}
      className={className}
      style={style}
      aria-label={label}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        go(to);
      }}
    >
      {children}
    </NextLink>
  );
}
