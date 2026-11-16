import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { CdnPicture } from '@/components/CdnMedia';
import WorkGallery from './WorkGallery';
import { getSector } from '@/lib/data';

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** Project page for work that lives only in the database (no written case study). */
export default function WorkProject({ project: p, next }) {
  const sector = getSector(p.sector);
  const counts = [
    p.counts.images && plural(p.counts.images, 'image'),
    p.counts.videos && plural(p.counts.videos, 'video'),
  ].filter(Boolean);

  return (
    <>
      <section className="env-ink case-hero">
        <div className="wrap">
          <p className="mono mute" style={{ marginBottom: 22 }}>
            {sector ? <Link to={'/work/sector/' + sector.id}>{sector.name}</Link> : p.category}
            {counts.length ? ' · ' + counts.join(' · ') : ''}
          </p>
          <div className="grid">
            <div className="t">
              <h1 className="d2">{p.name}</h1>
              {p.nameAr && (
                <span className="ar" lang="ar">
                  {p.nameAr}
                </span>
              )}
            </div>
          </div>
          {p.summary && (
            <p className="d3" style={{ marginTop: 28, maxWidth: '30ch' }}>
              {p.summary}
            </p>
          )}
        </div>
      </section>

      {p.cover && (
        <section className="case-stage">
          <div className="wrap">
            <CdnPicture media={p.cover} className="wp-cover" loading="eager" sizes="(max-width: 1280px) 100vw, 1280px" />
          </div>
        </section>
      )}

      <section className="sec env-paper" aria-labelledby="h-gal">
        <div className="wrap">
          <header className="shead">
            <p className="mono">The work</p>
            <h2 id="h-gal" className="d2">
              On the board.
            </h2>
          </header>
          <WorkGallery name={p.name} collections={p.collections} />
          <p style={{ marginTop: 'clamp(40px,6vw,80px)' }}>
            <Link to="/contact" className="btn">
              {'Play a similar move '}
              <span className="arr">
                <Icon name="ne" />
              </span>
            </Link>
          </p>
        </div>
      </section>

      {next && (
        <section className="env-red">
          <div className="wrap">
            <Link to={'/work/' + next.slug} className="next">
              <p className="mono">{'Next game · ' + (getSector(next.sector)?.name || next.category)}</p>
              <h2 className="d1">
                {next.name} <Icon name="right" />
              </h2>
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
