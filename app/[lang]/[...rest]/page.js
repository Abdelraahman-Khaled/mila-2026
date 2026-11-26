import { notFound } from 'next/navigation';

// Any path no other route matches (e.g. /ar/xyz) lands here and renders
// app/[lang]/not-found.js inside the site layout (header, footer, language),
// instead of Next's bare default 404.
export const dynamicParams = true;

export default function CatchAll() {
  notFound();
}
