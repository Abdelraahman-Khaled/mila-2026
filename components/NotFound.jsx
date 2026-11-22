'use client';

import Link from './Link';
import Icon from '@/components/Icon';
import { useT } from './lang';

export default function NotFound() {
  const t = useT();
  return (
    <section className="env-ink">
      <div className="wrap phead">
        <p className="mono">404</p>
        <h1 className="d1">{t('Wrong square.', 'مربع غلط.')}</h1>
        <p style={{ marginTop: 40 }}>
          <Link to="/" className="btn">
            {t('Back to the start ', 'ارجع للبداية ')}
            <span className="arr"><Icon name="ne" /></span>
          </Link>
        </p>
      </div>
    </section>
  );
}
