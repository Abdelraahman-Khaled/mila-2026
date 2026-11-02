import Img from '@/components/Img';
import Link from '@/components/Link';
import PostCard from '@/components/PostCard';
import Tagline from '@/components/Tagline';
import { ARTICLES } from '@/lib/data';

export default function ArticlePage({ article: t }) {
  const more = ARTICLES.filter((a) => a.slug !== t.slug).slice(0, 3);
  return (
    <>
      <article className="env-paper">
        <header className="art-cover">
          <Img name={t.cover} alt="" priority sizes="100vw" />
          <div className="wrap art-head">
            <div className="banner">
              <span className="sample">Sample</span>
              <p>Written for this prototype. Not published.</p>
            </div>
            <p className="mono" style={{ marginBottom: 20 }}>
              <Link to="/playbook">The Playbook</Link>
              {' · '}
              {t.kicker}
              {' · '}
              {t.read}
              {' read'}
            </p>
            <h1 className="d2">{t.title}</h1>
            <p className="lede" style={{ marginTop: 28 }}>
              {t.dek}
            </p>
          </div>
        </header>
        <div className="wrap art-body" style={{ paddingTop: 'clamp(60px,8vw,110px)' }}>
          <aside className="art-meta mono">
            Mila Knight
            <br />
            The Playbook
            <br />
            <br />
            <Tagline />
          </aside>
          {t.body.map(([kind, text], i) =>
            kind === 'h' ? <h2 key={i}>{text}</h2> : kind === 'q' ? <blockquote key={i}>{text}</blockquote> : <p key={i}>{text}</p>,
          )}
        </div>
      </article>
      <section className="env-ink sec">
        <div className="wrap">
          <p className="mono mute" style={{ marginBottom: 30 }}>
            Keep reading
          </p>
          <div className="pb-grid">
            {more.map((a) => (
              <PostCard key={a.slug} a={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
