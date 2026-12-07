'use client';

import { useMemo, useRef, useState } from 'react';
import Link from './Link';
import { isEmail, isPhone } from '@/lib/gameplan';
import Icon from '@/components/Icon';
import { useContent, useLang } from './lang';
import { tr } from '@/lib/i18n';
import { waHref } from '@/lib/whatsapp';
import { gamePlanText } from '@/lib/gameplan-text';
import { scrollToTarget } from '@/lib/scroll';
import { content } from '@/lib/content';

function Question({ n, step, title, opts, val, set, next, setStep, t }) {
  return (
    <div className={'gp-q' + (step === n ? ' on' : step > n ? ' past' : '')} aria-hidden={step !== n}>
      <p className="mono red">{t(`Question ${n + 1} of 3`, `السؤال ${n + 1} من 3`)}</p>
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

/** Free tool: three questions -> a written game plan. The lead is emailed to the company in the background (/api/lead). */
export default function GamePlan() {
  const lang = useLang();
  const t = tr(lang);
  const c = useContent();
  const { CONTACT, getProject, getService, GP_BUSINESS, GP_NEEDS, GP_PLANS, GP_STAGES, GP_STAGE_LINES } = c;
  const [step, setStep] = useState(0);
  const [business, setBusiness] = useState(null);
  const [need, setNeed] = useState(null);
  const [stage, setStage] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);
  const [trap, setTrap] = useState(''); // honeypot, see the hidden field in the form
  const [leadStatus, setLeadStatus] = useState('idle');
  const [mailStatus, setMailStatus] = useState('idle'); // idle | sending | sent | error
  const boxRef = useRef(null);
  const sentFor = useRef(''); // last details sent, so "Back" + resubmit doesn't email the same lead twice

  const plan = useMemo(() => {
    if (!need || !stage) return null;
    return { g: GP_PLANS[need], stageLine: GP_STAGE_LINES[stage] };
  }, [need, stage, GP_PLANS, GP_STAGE_LINES]);

  const nm = name.trim();
  const text = plan ? gamePlanText({ lang, c, need, stage, name: nm, phone, email }) : '';

  // Email the plan to the visitor (server rebuilds the text from the ids).
  const sendCopy = async () => {
    if (mailStatus === 'sending' || mailStatus === 'sent') return;
    setMailStatus('sending');
    try {
      const res = await fetch('/api/gameplan/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, need, stage, name: nm, email: email.trim(), website: trap }),
      });
      setMailStatus(res.ok ? 'sent' : 'error');
    } catch {
      setMailStatus('error');
    }
  };

  // Build the plan immediately, but only confirm delivery after the API succeeds.
  const sendLead = async () => {
    const key = [business, need, stage, nm, phone.trim(), email.trim()].join('|');
    if (sentFor.current === key) return;
    sentFor.current = key;
    setLeadStatus('sending');
    // The lead reaches the team in English, whatever language the visitor used.
    const en = content('en');
    const label = (list, id) => list.find((o) => o.id === id)?.l || id || '';
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          source: 'gameplan',
          name: nm,
          phone: phone.trim(),
          email: email.trim(),
          business: label(en.GP_BUSINESS, business),
          need: label(en.GP_NEEDS, need),
          stage: label(en.GP_STAGES, stage),
          page: window.location.href,
          lang,
          plan: gamePlanText({ lang: 'en', c: en, need, stage, name: nm, phone, email }),
          website: trap,
        }),
      });
      if (!res.ok) throw new Error('Lead delivery failed');
      setLeadStatus('sent');
    } catch {
      sentFor.current = '';
      setLeadStatus('error');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const q = { step, setStep, t };

  return (
    <div className="gp" ref={boxRef}>
      <div className="gp-steps" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={step >= i ? 'on' : ''} />
        ))}
      </div>
      {step < 4 && (
        <div className="gp-stage">
          <Question {...q} n={0} title={t('What do you run?', 'وش عندك؟')} opts={GP_BUSINESS} val={business} set={setBusiness} next={1} />
          <Question
            {...q}
            n={1}
            title={t('What do you need most right now?', 'وش أكثر شيء تحتاجه الحين؟')}
            opts={GP_NEEDS}
            val={need}
            set={setNeed}
            next={2}
          />
          <Question {...q} n={2} title={t('Where are you today?', 'وين وصلت اليوم؟')} opts={GP_STAGES} val={stage} set={setStage} next={3} />
          <form
            className={'gp-q' + (step === 3 ? ' on' : '')}
            aria-hidden={step !== 3}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (isEmail(email) && isPhone(phone)) {
                sendLead();
                setStep(4);
              } else {
                e.currentTarget.querySelector(!isPhone(phone) ? 'input[type="tel"]' : 'input[type="email"]')?.focus();
              }
            }}
          >
            <p className="mono red">{t('Last step', 'آخر خطوة')}</p>
            <p className="d3">{t('Where should we send your plan?', 'وين نرسل لك الخطة؟')}</p>
            {/* Honeypot: hidden from people, bots fill it and their lead is dropped. */}
            <input
              type="text"
              // A name autofill doesn't know: "website" got filled by browsers, which silently dropped real sends.
              name="mk_hp_field"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
              tabIndex={-1}
              autoComplete="new-password"
              data-lpignore="true"
              data-1p-ignore="true"
              aria-hidden="true"
              style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', opacity: 0, pointerEvents: 'none' }}
            />
            <div className="gp-fields">
              <label>
                <span className="mono">{t('Your name (optional)', 'اسمك (اختياري)')}</span>
                <input name="name" tabIndex={step === 3 ? 0 : -1} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label>
                <span className="mono">{t('Phone', 'رقم الجوال')}</span>
                <input
                  tabIndex={step === 3 ? 0 : -1}
                  type="tel"
                  name="phone"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+966 5x xxx xxxx"
                  aria-invalid={tried && !isPhone(phone)}
                  aria-describedby={tried && !isPhone(phone) ? 'gameplan-phone-error' : undefined}
                />
              </label>
              <label>
                <span className="mono">{t('Email', 'الإيميل')}</span>
                <input
                  tabIndex={step === 3 ? 0 : -1}
                  type="email"
                  name="email"
                  spellCheck={false}
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  aria-invalid={tried && !isEmail(email)}
                  aria-describedby={tried && !isEmail(email) ? 'gameplan-email-error' : undefined}
                />
              </label>
            </div>
            {tried && !isPhone(phone) && <p id="gameplan-phone-error" className="gp-err" role="alert">{t('Please enter a valid phone number.', 'اكتب رقم جوال صحيح لو سمحت.')}</p>}
            {tried && !isEmail(email) && <p id="gameplan-email-error" className="gp-err" role="alert">{t('Please enter a valid email address.', 'اكتب إيميل صحيح لو سمحت.')}</p>}
            <button className="btn" type="submit" tabIndex={step === 3 ? 0 : -1} style={{ marginTop: 26 }}>
              {t('Build my game plan ', 'جهّز خطة لعبي ')}
              <span className="arr"><Icon name="ne" /></span>
            </button>
          </form>
        </div>
      )}
      {step > 0 && step < 4 && (
        <button type="button" className="gp-back mono" onClick={() => setStep(step - 1)}>
          <Icon name="left" /> {t('Back', 'رجوع')}
        </button>
      )}
      {step === 4 && plan && (
        <div className="gp-plan" aria-live="polite">
          <div className="gp-head">
            <p className="mono red">{t('Your game plan · ready', 'خطة لعبك · جاهزة')}</p>
            <p className="d2">
              {nm ? t(`${nm}, here's your move.`, `${nm}، هذي نقلتك.`) : t("Here's your move.", 'هذي نقلتك.')}
            </p>
          </div>
          <div className="gp-grid">
            <section style={{ '--d': '0s' }}>
              <p className="mono mute">{t('The board', 'الرقعة')}</p>
              <p className="big">{plan.g.read}</p>
              <p className="mute" style={{ marginTop: 12 }}>
                {plan.stageLine}
              </p>
            </section>
            <section style={{ '--d': '.12s' }}>
              <p className="mono mute">{t('Opening moves · first 30 days', 'النقلات الافتتاحية · أول 30 يوم')}</p>
              <ol>
                {plan.g.moves.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ol>
            </section>
            <section style={{ '--d': '.24s' }}>
              <p className="mono mute">{t("The services we'd play", 'الخدمات اللي نلعبها')}</p>
              <div className="movesvc">
                {plan.g.services.map((s) => (
                  <span key={s}>{getService(s).name}</span>
                ))}
              </div>
              <p className="mono mute" style={{ marginTop: 26 }}>
                {t("What we'll measure", 'وش بنقيس')}
              </p>
              <ul>
                {plan.g.kpis.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </section>
            <section style={{ '--d': '.36s' }}>
              <p className="mono red">{t('Proof on the board', 'دليل على الرقعة')}</p>
              <p className="big">{plan.g.proof.line}</p>
              <Link to={'/work/' + plan.g.proof.slug} className="tlink" style={{ marginTop: 18 }}>
                {t('See the case · ', 'شوف الحالة · ')}
                {getProject(plan.g.proof.slug).short} <span className="arr"><Icon name="ne" /></span>
              </Link>
            </section>
          </div>
          <div className="gp-actions">
            {mailStatus === 'sent' ? (
              <div className="gp-sent" role="status">
                <span className="gp-sent-ic" aria-hidden="true"><Icon name="check" /></span>
                <div>
                  <p className="gp-sent-t">{t('Plan sent to your email', 'انرسلت الخطة لإيميلك')}</p>
                  <p className="gp-sent-to" dir="ltr">{email.trim()}</p>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={sendCopy}
                disabled={mailStatus === 'sending'}
                aria-busy={mailStatus === 'sending'}
              >
                {mailStatus === 'sending' ? (
                  t('Sending…', 'جاري الإرسال…')
                ) : (
                  <>
                    {mailStatus === 'error' ? t('Try again · ', 'حاول مرة ثانية · ') : t('Send it to ', 'أرسلها إلى ')}
                    {email.trim()} <span className="arr"><Icon name="ne" /></span>
                  </>
                )}
              </button>
            )}
            <button type="button" className="tlink" onClick={copy}>
              {copied ? (
                <>
                  {t('Copied', 'تم النسخ')} <Icon name="check" />
                </>
              ) : (
                t('Copy the plan', 'انسخ الخطة')
              )}
            </button>
            <button
              type="button"
              className="tlink"
              onClick={() => {
                // The plan is much taller than the questions. Reset with the box's top in view,
                // or the page shrinks under the reader and drops them somewhere below the tool.
                const box = boxRef.current;
                if (box && box.getBoundingClientRect().top < 0) {
                  scrollToTarget(box, { smooth: false, offset: -100 });
                }
                setStep(0);
                setBusiness(null);
                setNeed(null);
                setStage(null);
                setMailStatus('idle');
              }}
            >
              {t('Start again', 'ابدأ من جديد')}
            </button>
          </div>
          <p className="mono mute gp-note" aria-live="polite">
            {mailStatus === 'sent' ? t(
              "Not in your inbox in a minute? Check your spam folder.",
              'ما لقيتها خلال دقيقة؟ شيّك على مجلد السبام.',
            ) : mailStatus === 'error' ? t(
              "We couldn't email it right now. Copy the plan instead, or try again.",
              'ما قدرنا نرسلها الحين. انسخ الخطة أو حاول مرة ثانية.',
            ) : leadStatus === 'sent' ? t(
              "Our team has your plan and will reach out on your phone soon. Want a copy? Send it to your email or copy it.",
              'وصلت خطتك لفريقنا وبنتواصل معك على جوالك قريب. تبغى نسخة لك؟ أرسلها لإيميلك أو انسخها.',
            ) : leadStatus === 'error' ? t(
              "Your plan is ready, but it didn't reach our team. Send it on WhatsApp so we can follow up.",
              'خطتك جاهزة، لكن ما وصلت لفريقنا. أرسلها على واتساب عشان نتابع معك.',
            ) : t('Your plan is ready. Sending it to our team…', 'خطتك جاهزة. جاري إرسالها لفريقنا…')}
          </p>
          {leadStatus === 'error' && (
            <a className="tlink" href={waHref(CONTACT.tel, text)} target="_blank" rel="noopener noreferrer">
              {t('Send the plan on WhatsApp', 'أرسل الخطة على واتساب')}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
