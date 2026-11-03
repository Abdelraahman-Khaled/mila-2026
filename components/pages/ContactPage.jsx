'use client';

import { useState } from 'react';
import { CONTACT, CONTACT_WHO, PROBLEMS } from '@/lib/data';
import Icon from '@/components/Icon';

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
  const ready = Boolean(problem && who);

  return (
    <>
      <section className="env-ink ct-hero">
        <div className="wrap phead ct-head">
          <p className="mono">Contact</p>
          <h1 className="d1">
            Bring us the problem.
            <br />
            <em>We&apos;ll find the move.</em>
          </h1>
          <p className="lede">Two quick choices and we&apos;ll draft the email for you.</p>
        </div>

        <div className="wrap ct-composer">
          <div className="ct-steps">
            <fieldset className="ct-step">
              <legend>
                <span className="ct-num">01</span>
                <span className="d3">What&apos;s the problem?</span>
              </legend>
              <div className="ct-opts">
                {PROBLEMS.map((x) => (
                  <button key={x.id} type="button" aria-pressed={problem === x.id} onClick={() => setProblem(x.id)}>
                    {x.q}
                  </button>
                ))}
                <button type="button" aria-pressed={problem === 'other'} onClick={() => setProblem('other')}>
                  Something else
                </button>
              </div>
            </fieldset>

            <fieldset className="ct-step">
              <legend>
                <span className="ct-num">02</span>
                <span className="d3">Who are you?</span>
              </legend>
              <div className="ct-opts">
                {CONTACT_WHO.map((w) => (
                  <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)}>
                    {w}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <aside className="ct-brief" aria-label="Your brief">
            <div className="ct-brief-top">
              <p className="mono">Your brief</p>
              <span className={'ct-status' + (ready ? ' on' : '')}>{ready ? 'Ready' : 'Draft'}</span>
            </div>
            <pre aria-live="polite">{`Subject: ${subject}\n\n${body}`}</pre>
            <a className="btn ct-send" href={mailto}>
              {'Open in your email app '}
              <span className="arr"><Icon name="ne" /></span>
            </a>
            <p className="ct-note">
              Nothing is sent from this page. It opens a draft to {CONTACT.email}.
            </p>
          </aside>
        </div>
      </section>

      <section className="env-deep ct-direct">
        <div className="wrap">
          <p className="mono ct-label">Or reach us directly</p>
          <div className="ct-cards">
            <a className="ct-card" href={'mailto:' + CONTACT.email}>
              <span className="mono">Email</span>
              <strong>{CONTACT.email}</strong>
              <span className="arr" aria-hidden="true"><Icon name="ne" /></span>
            </a>
            <a className="ct-card" href={'tel:' + CONTACT.tel}>
              <span className="mono">Phone</span>
              <strong dir="ltr">{CONTACT.phone}</strong>
              <span className="arr" aria-hidden="true"><Icon name="ne" /></span>
            </a>
            <div className="ct-card ct-where">
              <span className="mono">Where we work</span>
              <ul>
                {CONTACT.markets.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <span className="ct-base">Base · {CONTACT.base}</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
