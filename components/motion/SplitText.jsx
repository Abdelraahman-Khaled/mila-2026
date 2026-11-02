'use client';

import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/motion';

/** Heading whose words rise in, line by line, when it enters the viewport. */
export default function SplitText({ text, as: Tag = 'h2', className = '', delay = 0, accent = [] }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const lines = text.split('\n');
  let n = 0;
  return (
    <Tag ref={ref} className={'split ' + (on ? 'on ' : '') + className} aria-label={text.replace(/\n/g, ' ')}>
      {lines.map((line, li) => (
        <span key={li} className="ln" aria-hidden="true">
          {line.split(' ').map((word, wi) => {
            const idx = n++;
            return (
              <span key={wi}>
                {wi > 0 && ' '}
                <span className="w">
                  <span style={{ transitionDelay: delay + idx * 0.055 + 's' }} className={accent.includes(li) ? 'acc' : ''}>
                    {word}
                  </span>
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
