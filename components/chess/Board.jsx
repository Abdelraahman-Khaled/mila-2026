import { FILES, isDark } from '@/lib/chess';

/** Checkerboard squares (+ optional a–h / 1–8 coordinates); children are positioned pieces. */
export default function Board({ size = 8, hot = [], children, coords = true }) {
  const squares = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const isHot = hot.some(([hx, hy]) => hx === x && hy === y);
      squares.push(<div key={x + '-' + y} className={'sq' + (isDark(x, y) ? ' dk' : '') + (isHot ? ' hot' : '')} />);
    }
  return (
    <>
      <div className="sqs" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }} aria-hidden="true">
        {squares}
      </div>
      {coords && size === 8 && (
        <>
          <div className="files mono" aria-hidden="true">
            {[...FILES].map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
          <div className="ranks mono" aria-hidden="true">
            {[8, 7, 6, 5, 4, 3, 2, 1].map((r) => (
              <span key={r}>{r}</span>
            ))}
          </div>
        </>
      )}
      {children}
    </>
  );
}
