'use client';

import { useRef, useState } from 'react';
import { knightTransform, lPath, sqToXY } from '@/lib/chess';
import { reducedMotion } from '@/lib/motion';

/** Knight position + animated jumps (each jump traces its L and lifts at the corner). */
export default function useKnight(start) {
  const [pos, setPosState] = useState(() => sqToXY(start));
  const posRef = useRef(pos); // current square, readable between chained jumps
  const ref = useRef(null);
  const setPos = (p) => {
    posRef.current = p;
    setPosState(p);
  };

  /** One jump from the current square to `to`. */
  const move = (to, done, duration = 560) => {
    const from = posRef.current;
    const { corner } = lPath(from, to);
    const el = ref.current;
    if (reducedMotion() || !el?.animate) {
      setPos(to);
      done?.();
      return;
    }
    const anim = el.animate(
      [
        { transform: knightTransform(from[0], from[1]) },
        { transform: knightTransform(corner[0], corner[1], 1.18), offset: 0.55 },
        { transform: knightTransform(to[0], to[1]) },
      ],
      { duration, easing: 'cubic-bezier(.55,0,.3,1)' },
    );
    anim.onfinish = () => {
      // Keep the element at the landing square until React re-renders it there.
      el.style.transform = knightTransform(to[0], to[1]);
      setPos(to);
      done?.();
    };
  };

  /** A chain of legal knight jumps, one after another. */
  const moveAlong = (route, done) => {
    const hop = route.length > 2 ? 430 : 520;
    const next = (i) => (i >= route.length ? done?.() : move(route[i], () => setTimeout(() => next(i + 1), 60), hop));
    next(0);
  };

  return { pos, ref, move, moveAlong, reset: (sq) => setPos(sqToXY(sq)) };
}
