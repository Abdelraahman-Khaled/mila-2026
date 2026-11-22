import Piece from '@/components/chess/Piece';
import KnightPiece from '@/components/chess/KnightPiece';
import { useT } from '@/components/lang';

/** "Others push pawns. We play the knight." illustration. */
export default function PovKnight() {
  const t = useT();
  const cells = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) cells.push(<i key={x + '' + y} className={(x + y) % 2 ? 'dk' : ''} />);
  return (
    <div className="pvk" aria-hidden="true">
      <div className="pvk-board">
        {cells}
        <span className="pvk-goal">{t('Outcome', 'النتيجة')}</span>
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
          <span>{t('More posts · more ads · more noise. One square at a time.', 'منشورات أكثر · إعلانات أكثر · ضجيج أكثر. مربع ورا مربع.')}</span>
        </p>
        <p>
          <KnightPiece />
          <span>{t('One move, chosen. Straight to the outcome.', 'نقلة واحدة مختارة. على النتيجة مباشرة.')}</span>
        </p>
      </div>
    </div>
  );
}
