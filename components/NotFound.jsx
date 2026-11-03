import Link from './Link';
import Icon from '@/components/Icon';

export default function NotFound() {
  return (
    <section className="env-ink">
      <div className="wrap phead">
        <p className="mono">404</p>
        <h1 className="d1">Wrong square.</h1>
        <p style={{ marginTop: 40 }}>
          <Link to="/" className="btn">
            {'Back to the start '}
            <span className="arr"><Icon name="ne" /></span>
          </Link>
        </p>
      </div>
    </section>
  );
}
