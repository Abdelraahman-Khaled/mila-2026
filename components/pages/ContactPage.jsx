'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { useContent, useLang } from '@/components/lang';
import { tr } from '@/lib/i18n';

/** "Bring us the problem" — builds an email brief from two quick choices. */
export default function ContactPage() {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT, CONTACT_WHO, PROBLEMS } = useContent();
  const [problem, setProblem] = useState(null);
  // Index into CONTACT_WHO, so switching language keeps the choice.
  const [whoIdx, setWho] = useState(null);
  const who = whoIdx == null ? null : CONTACT_WHO[whoIdx];
  const p = PROBLEMS.find((x) => x.id === problem);
  const subject = t(`New brief${p ? ': ' + p.q : ''}`, `طلب جديد${p ? ': ' + p.q : ''}`);
  const problemText = p ? p.q : problem === 'other' ? t('[describe it]', '[اكتبها هنا]') : t('[pick one]', '[اختر وحدة]');
  const body = t(
    `Hi Mila Knight,

We are a ${who ? who.toLowerCase() : '[type of business]'}.
The problem: ${problemText}

Let's talk.
`,
    `مرحبًا ميلا نايت،

نحن: ${who || '[نوع البزنس]'}.
المشكلة: ${problemText}

خلّنا نتكلم.
`,
  );
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const ready = Boolean(problem && who);

  return (
    <>
      <section className="env-ink ct-hero">
        <div className="wrap phead ct-head">
          <p className="mono">{t('Contact', 'تواصل معنا')}</p>
          <h1 className="d1">
            {t('Bring us the problem.', 'جيب لنا المشكلة.')}
            <br />
            <em>{t("We'll find the move.", 'وإحنا نلقى النقلة.')}</em>
          </h1>
          <p className="lede">{t("Two quick choices and we'll draft the email for you.", 'اختيارين سريعين ونكتب لك الإيميل جاهز.')}</p>
        </div>

        <div className="wrap ct-composer">
          <div className="ct-steps">
            <fieldset className="ct-step">
              <legend>
                <span className="ct-num">01</span>
                <span className="d3">{t("What's the problem?", 'وش المشكلة؟')}</span>
              </legend>
              <div className="ct-opts">
                {PROBLEMS.map((x) => (
                  <button key={x.id} type="button" aria-pressed={problem === x.id} onClick={() => setProblem(x.id)}>
                    {x.q}
                  </button>
                ))}
                <button type="button" aria-pressed={problem === 'other'} onClick={() => setProblem('other')}>
                  {t('Something else', 'شيء ثاني')}
                </button>
              </div>
            </fieldset>

            <fieldset className="ct-step">
              <legend>
                <span className="ct-num">02</span>
                <span className="d3">{t('Who are you?', 'مين أنت؟')}</span>
              </legend>
              <div className="ct-opts">
                {CONTACT_WHO.map((w, i) => (
                  <button key={w} type="button" aria-pressed={whoIdx === i} onClick={() => setWho(i)}>
                    {w}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <aside className="ct-brief" aria-label={t('Your brief', 'طلبك')}>
            <div className="ct-brief-top">
              <p className="mono">{t('Your brief', 'طلبك')}</p>
              <span className={'ct-status' + (ready ? ' on' : '')}>{ready ? t('Ready', 'جاهز') : t('Draft', 'مسودة')}</span>
            </div>
            <pre aria-live="polite">{`${t('Subject', 'الموضوع')}: ${subject}\n\n${body}`}</pre>
            <a className="btn ct-send" href={mailto}>
              {t('Open in your email app ', 'افتحه في تطبيق الإيميل ')}
              <span className="arr"><Icon name="ne" /></span>
            </a>
            <p className="ct-note">
              {t('Nothing is sent from this page. It opens a draft to ', 'ما يُرسل شيء من هذي الصفحة. بس يفتح مسودة إلى ')}
              {CONTACT.email}.
            </p>
          </aside>
        </div>
      </section>

      <section className="env-deep ct-direct">
        <div className="wrap">
          <p className="mono ct-label">{t('Or reach us directly', 'أو تواصل معنا مباشرة')}</p>
          <div className="ct-cards">
            <a className="ct-card" href={'mailto:' + CONTACT.email}>
              <span className="mono">{t('Email', 'الإيميل')}</span>
              <strong>{CONTACT.email}</strong>
              <span className="arr" aria-hidden="true"><Icon name="ne" /></span>
            </a>
            <a className="ct-card" href={'tel:' + CONTACT.tel}>
              <span className="mono">{t('Phone', 'الجوال')}</span>
              <strong dir="ltr">{CONTACT.phone}</strong>
              <span className="arr" aria-hidden="true"><Icon name="ne" /></span>
            </a>
            <div className="ct-card ct-where">
              <span className="mono">{t('Where we work', 'وين نشتغل')}</span>
              <ul>
                {CONTACT.markets.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <span className="ct-base">
                {t('Base · ', 'المقر · ')}
                {CONTACT.base}
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
