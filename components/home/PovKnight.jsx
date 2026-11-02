import Piece from '@/components/chess/Piece';
import KnightPiece from '@/components/chess/KnightPiece';

/** "Others push pawns. We play the knight." illustration. */
export default function PovKnight() {
  const cells = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) cells.push(<i key={x + '' + y} className={(x + y) % 2 ? 'dk' : ''} />);
  return (
    <div className="pvk" aria-hidden="true">
      <div className="pvk-board">
        {cells}
        <span className="pvk-goal">Outcome</span>
        {[2, 4, 5].map((col, i) => (
          <span key={col} className="pvk-pawn" style={{ left: `${(col * 100) / 6}%`, animationDelay: i * 0.25 + 's' }}>
            <Piece type="pawn" />
          </span>
        ))}
        <span className="pvk-knight">
          <KnightPiece />
        </span>
      </div>
      <div className="pvk-legend">
        <p>
          <Piece type="pawn" />
          <span>More posts · more ads · more noise. One square at a time.</span>
        </p>
        <p>
          <KnightPiece />
          <span>One move, chosen. Straight to the outcome.</span>
        </p>
      </div>
    </div>
  );
}
