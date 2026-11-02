'use client';

import { useRef, useState } from 'react';
import { knightTransform, lPath, sqToXY } from '@/lib/chess';
import { reducedMotion } from '@/lib/motion';

/** Knight position + an animated L-shaped jump (lifts at the corner). */
export default function useKnight(start) {
  const [pos, setPos] = useState(() => sqToXY(start));
  const ref = useRef(null);

  const move = (to, done) => {
    const { corner } = lPath(pos, to);
    const el = ref.current;
    if (reducedMotion() || !el?.animate) {
      setPos(to);
      done?.();
      return;
    }
    const anim = el.animate(
      [
        { transform: knightTransform(pos[0], pos[1]) },
        { transform: knightTransform(corner[0], corner[1], 1.18), offset: 0.55 },
        { transform: knightTransform(to[0], to[1]) },
      ],
      { duration: 560, easing: 'cubic-bezier(.55,0,.3,1)' },
    );
    anim.onfinish = () => {
      setPos(to);
      done?.();
    };
  };

  return { pos, ref, move, reset: (sq) => setPos(sqToXY(sq)) };
}
