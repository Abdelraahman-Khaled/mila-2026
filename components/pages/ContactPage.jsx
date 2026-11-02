'use client';

import { useState } from 'react';
import { CONTACT, CONTACT_WHO, PROBLEMS } from '@/lib/data';

/** "Bring us the problem" — builds an email brief from two quick choices. */
export default function ContactPage() {
  const [problem, setProblem] = useState(null);
  const [who, setWho] = useState(null);
  const p = PROBLEMS.find((x) => x.id === problem);
  const subject = `New brief${p ? ': ' + p.q : ''}`;
  const body = `Hi Mila Knight,

We are a ${who ? who.toLowerCase() : '[type of business]'}.
The problem: ${p ? p.q : problem === 'other' ? '[describe it]' : '[pick one]'}

Let's talk.
`;
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <>
      <section className="env-red">
        <div className="wrap phead">
          <p className="mono">Contact</p>
          <h1 className="d1">
            Bring us the problem.
            <br />
            <em>We&apos;ll find the move.</em>
          </h1>
        </div>
        <div className="wrap composer" style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
          <div className="q">
            <div>
              <p className="d3" id="q1">
                What&apos;s the problem?
              </p>
              <div className="opts" role="group" aria-labelledby="q1">
                {PROBLEMS.map((x) => (
                  <button key={x.id} aria-pressed={problem === x.id} onClick={() => setProblem(x.id)}>
                    {x.q}
                  </button>
                ))}
                <button aria-pressed={problem === 'other'} onClick={() => setProblem('other')}>
                  Something else
                </button>
              </div>
            </div>
            <div style={{ marginTop: 44 }}>
              <p className="d3" id="q2">
                Who are you?
              </p>
              <div className="opts" role="group" aria-labelledby="q2">
                {CONTACT_WHO.map((w) => (
                  <button key={w} aria-pressed={who === w} onClick={() => setWho(w)}>
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="out">
            <p className="mono red">Your brief</p>
            <pre aria-live="polite">{`Subject: ${subject}\n\n${body}`}</pre>
            <a className="btn" href={mailto}>
              {'Open in your email app '}
              <span className="arr">↗</span>
            </a>
            <p className="mono mute" style={{ marginTop: 16 }}>
              {'Nothing is sent from this page. It opens a draft to '}
              {CONTACT.email}.
            </p>
          </div>
        </div>
      </section>
      <section className="env-ink sec">
        <div className="wrap grid" style={{ rowGap: 40 }}>
          <div style={{ gridColumn: '1 / span 7' }}>
            <div className="lines" style={{ marginTop: 0 }}>
              <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>
              <a href={'tel:' + CONTACT.tel}>{CONTACT.phone}</a>
            </div>
          </div>
          <div style={{ gridColumn: '9 / span 4' }}>
            <p className="mono mute" style={{ marginBottom: 12 }}>
              Where we work
            </p>
            {CONTACT.markets.map((m) => (
              <p key={m} style={{ fontSize: 22, fontWeight: 700 }}>
                {m}
              </p>
            ))}
            <p className="mono mute" style={{ marginTop: 26 }}>
              {'Base · '}
              {CONTACT.base}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
