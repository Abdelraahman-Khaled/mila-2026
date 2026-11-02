import Link from './Link';
import Img from './Img';

export default function PostCard({ a, big }) {
  return (
    <Link to={'/playbook/' + a.slug} className={'post rv' + (big ? ' big' : '')} data-cursor="Read">
      <div className="post-img">
        <Img
          name={a.cover}
          alt=""
          loading="lazy"
          sizes={big ? '(max-width: 860px) 100vw, 60vw' : '(max-width: 860px) 100vw, 33vw'}
        />
        <span className="sample">Sample</span>
      </div>
      <div className="post-t">
        <p className="mono">
          <span className="red">{a.kicker}</span>
          {' · '}
          {a.read}
          {' read'}
        </p>
        <h3>{a.title}</h3>
        <p className="mute">{a.dek}</p>
      </div>
    </Link>
  );
}
