'use client';

import { useEffect, useState } from 'react';
import { reducedMotion } from '@/lib/motion';

/** Cycles through `words`, one every `every` ms. */
export default function Rotator({ words, every = 2200 }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reducedMotion()) return;
    const id = setInterval(() => setI((x) => (x + 1) % words.length), every);
    return () => clearInterval(id);
  }, [words.length, every]);

  return (
    <span className="rot" aria-live="off">
      {words.map((w, k) => (
        <span
          key={w}
          className={'rot-w' + (k === i ? ' on' : k === (i - 1 + words.length) % words.length ? ' out' : '')}
        >
          {w}
        </span>
      ))}
      <span className="rot-size" aria-hidden="true">
        {words[i]}
      </span>
    </span>
  );
}
