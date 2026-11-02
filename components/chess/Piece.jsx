import { BASE_PATH, PIECE_SHAPES } from '@/lib/chess';

export default function Piece({ type, className = '', title }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={'piece ' + className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
    >
      <g fill="#ebe5dd" stroke="#141213" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        {PIECE_SHAPES[type]}
        <path d={BASE_PATH} />
      </g>
    </svg>
  );
}
