import Board from './Board';
import Piece from './Piece';
import KnightPiece from './KnightPiece';
import { cellStyle } from '@/lib/chess';

/** 4×4 illustration for the "Three moves" steps. */
export default function MiniBoard({ step }) {
  const hot =
    step === 2
      ? [
          [0, 2],
          [0, 1],
          [1, 1],
        ]
      : step === 3
        ? [[3, 0]]
        : [];
  return (
    <div className="mini" aria-hidden="true">
      <Board size={4} hot={hot} coords={false}>
        <div className="pc" style={cellStyle(3, 0, 4)}>
          <Piece type="king" className={step === 3 ? 'fallen' : ''} />
        </div>
        <div className="pc" style={cellStyle(2, 2, 4)}>
          <Piece type="pawn" />
        </div>
        <div className="pc" style={cellStyle(3, 2, 4)}>
          <Piece type="pawn" />
        </div>
        <div className="pc" style={cellStyle(2, 1, 4)}>
          <Piece type="bishop" />
        </div>
        {step === 1 && <div className="lens" style={cellStyle(1.5, 1, 4)} />}
        {step === 2 && (
          <svg className="lpath" viewBox="0 0 4 4">
            <path d="M0.5 3.5 V1.5 H1.5" />
            <circle cx="1.5" cy="1.5" r=".12" />
          </svg>
        )}
        <div className="knight" style={cellStyle(step === 3 ? 1 : 0, step === 3 ? 1 : 3, 4)}>
          <KnightPiece />
        </div>
      </Board>
    </div>
  );
}
