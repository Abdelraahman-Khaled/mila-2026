import Icon from '@/components/Icon';

// Separator names: 'spark' (✦) or 'dot' (●); '' for none.
/**
 * Infinite CSS marquee (no JS at runtime). Works in server and client components,
 * so `render` can be a plain function.
 */
export default function Marquee({ items, reverse, outline, speed = 40, className = '', sep = 'spark', render }) {
  const row = (copy) => (
    <div className="mq-row" aria-hidden={copy > 0}>
      {items.map((item, i) => (
        <span key={i} className="mq-item">
          {render ? render(item, i) : <span className={outline && i % 2 ? 'ol' : ''}>{item}</span>}
          {sep && (
            <i className="mq-sep">
              <Icon name={sep} />
            </i>
          )}
        </span>
      ))}
    </div>
  );
  return (
    <div className={'mq ' + className}>
      <div className={'mq-track' + (reverse ? ' rev' : '')} style={{ animationDuration: speed + 's' }}>
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}
