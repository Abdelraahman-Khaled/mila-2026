'use client';

import { useMemo, useState } from 'react';
import Link from './Link';
import { CONTACT, getProject, getService } from '@/lib/data';
import { GP_BUSINESS, GP_NEEDS, GP_PLANS, GP_STAGES, GP_STAGE_LINES, isEmail } from '@/lib/gameplan';
import Icon from '@/components/Icon';

function Question({ n, step, title, opts, val, set, next, setStep }) {
  return (
    <div className={'gp-q' + (step === n ? ' on' : step > n ? ' past' : '')} aria-hidden={step !== n}>
      <p className="mono red">
        {'Question '}
        {n + 1}
        {' of 3'}
      </p>
      <p className="d3">{title}</p>
      <div className="gp-opts" role="group" aria-label={title}>
        {opts.map((o) => (
          <button
            key={o.id}
            type="button"
            tabIndex={step === n ? 0 : -1}
            aria-pressed={val === o.id}
            onClick={() => {
              set(o.id);
              setTimeout(() => setStep(next), 260);
            }}
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Free tool: three questions -> a written game plan, sent by email draft. */
export default function GamePlan() {
  const [step, setStep] = useState(0);
  const [business, setBusiness] = useState(null);
  const [need, setNeed] = useState(null);
  const [stage, setStage] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);

  const plan = useMemo(() => {
    if (!need || !stage) return null;
    const g = GP_PLANS[need];
    const who = GP_BUSINESS.find((b) => b.id === business)?.l.toLowerCase() || 'business';
    return { g, who, stageLine: GP_STAGE_LINES[stage] };
  }, [business, need, stage]);

  const text = plan
    ? [
        `Your Mila Knight game plan${name.trim() ? ', ' + name.trim() : ''}`,
        '',
        'THE BOARD',
        `${plan.g.read} ${plan.stageLine}`,
        '',
        'OUR OPENING MOVES (FIRST 30 DAYS)',
        ...plan.g.moves.map((m, i) => `${i + 1}. ${m}`),
        '',
        "THE SERVICES WE'D PLAY",
        plan.g.services.map((s) => getService(s).name).join(' · '),
        '',
        "WHAT WE'LL MEASURE",
        ...plan.g.kpis.map((k) => `- ${k}`),
        '',
        'PROOF ON THE BOARD',
        plan.g.proof.line,
        '',
        'NEXT MOVE',
        `Reply to this email or write to ${CONTACT.email} and we'll book a 20-minute call.`,
        '',
        'Mila Knight · Marketing. With A Business Mind.',
      ].join('\n')
    : '';

  const mailto = `mailto:${encodeURIComponent(email.trim())}?cc=${CONTACT.email}&subject=${encodeURIComponent(
    'Your Mila Knight game plan',
  )}&body=${encodeURIComponent(text)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="gp">
      <div className="gp-steps" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={step >= i ? 'on' : ''} />
        ))}
      </div>
      {step < 4 && (
        <div className="gp-stage">
          <Question step={step} setStep={setStep} n={0} title="What do you run?" opts={GP_BUSINESS} val={business} set={setBusiness} next={1} />
          <Question step={step} setStep={setStep} n={1} title="What do you need most right now?" opts={GP_NEEDS} val={need} set={setNeed} next={2} />
          <Question step={step} setStep={setStep} n={2} title="Where are you today?" opts={GP_STAGES} val={stage} set={setStage} next={3} />
          <form
            className={'gp-q' + (step === 3 ? ' on' : '')}
            aria-hidden={step !== 3}
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (isEmail(email)) setStep(4);
            }}
          >
            <p className="mono red">Last step</p>
            <p className="d3">Where should we send your plan?</p>
            <div className="gp-fields">
              <label>
                <span className="mono">Your name (optional)</span>
                <input tabIndex={step === 3 ? 0 : -1} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label>
                <span className="mono">Email</span>
                <input
                  tabIndex={step === 3 ? 0 : -1}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  aria-invalid={tried && !isEmail(email)}
                />
              </label>
            </div>
            {tried && !isEmail(email) && <p className="gp-err">Please enter a valid email address.</p>}
            <button className="btn" type="submit" tabIndex={step === 3 ? 0 : -1} style={{ marginTop: 26 }}>
              {'Build my game plan '}
              <span className="arr"><Icon name="ne" /></span>
            </button>
          </form>
        </div>
      )}
      {step > 0 && step < 4 && (
        <button type="button" className="gp-back mono" onClick={() => setStep(step - 1)}>
          <Icon name="left" /> Back
        </button>
      )}
      {step === 4 && plan && (
        <div className="gp-plan" aria-live="polite">
          <div className="gp-head">
            <p className="mono red">Your game plan · ready</p>
            <p className="d2">{name.trim() ? `${name.trim()}, here's your move.` : "Here's your move."}</p>
          </div>
          <div className="gp-grid">
            <section style={{ '--d': '0s' }}>
              <p className="mono mute">The board</p>
              <p className="big">{plan.g.read}</p>
              <p className="mute" style={{ marginTop: 12 }}>
                {plan.stageLine}
              </p>
            </section>
            <section style={{ '--d': '.12s' }}>
              <p className="mono mute">Opening moves · first 30 days</p>
              <ol>
                {plan.g.moves.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ol>
            </section>
            <section style={{ '--d': '.24s' }}>
              <p className="mono mute">The services we&apos;d play</p>
              <div className="movesvc">
                {plan.g.services.map((s) => (
                  <span key={s}>{getService(s).name}</span>
                ))}
              </div>
              <p className="mono mute" style={{ marginTop: 26 }}>
                What we&apos;ll measure
              </p>
              <ul>
                {plan.g.kpis.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </section>
            <section style={{ '--d': '.36s' }}>
              <p className="mono red">Proof on the board</p>
              <p className="big">{plan.g.proof.line}</p>
              <Link to={'/work/' + plan.g.proof.slug} className="tlink" style={{ marginTop: 18 }}>
                {'See the case · '}
                {getProject(plan.g.proof.slug).short} <span className="arr"><Icon name="ne" /></span>
              </Link>
            </section>
          </div>
          <div className="gp-actions">
            <a className="btn" href={mailto}>
              {'Send it to '}
              {email.trim()} <span className="arr"><Icon name="ne" /></span>
            </a>
            <button type="button" className="tlink" onClick={copy}>
              {copied ? (
                <>
                  Copied <Icon name="check" />
                </>
              ) : (
                'Copy the plan'
              )}
            </button>
            <button
              type="button"
              className="tlink"
              onClick={() => {
                setStep(0);
                setBusiness(null);
                setNeed(null);
                setStage(null);
              }}
            >
              Start again
            </button>
          </div>
          <p className="mono mute gp-note">
            {'Prototype: this opens your email app with the plan ready to send, copied to '}
            {CONTACT.email}. On the live site it arrives automatically.
          </p>
        </div>
      )}
    </div>
  );
}
