'use client';

import { useT } from './lang';

export default function Tagline() {
  const t = useT();
  return (
    <span className="tagline" aria-label={t('Marketing. With A Business Mind.', 'تسويق. بعقلية بزنس.')}>
      <span>{t('Marketing.', 'تسويق.')}</span>
      <b>{t('With A Business Mind', 'بعقلية بزنس')}</b>
    </span>
  );
}
