'use client';

import { useState } from 'react';
import { content } from '@/lib/content';
import Icon from '@/components/Icon';
import { useContent, useLang } from '@/components/lang';
import { tr } from '@/lib/i18n';
import { isPhone } from '@/lib/gameplan';
import { waHref } from '@/lib/whatsapp';

/**
 * "Bring us the problem" — two quick choices + name/phone/business, sent straight to the
 * company inbox through /api/lead, or carried over to WhatsApp with the same text.
 */
export default function ContactPage() {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT, CONTACT_WHO, PROBLEMS } = useContent();
  const [problem, setProblem] = useState(null);
  // Index into CONTACT_WHO, so switching language keeps the choice.
  const [whoIdx, setWho] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [trap, setTrap] = useState(''); // honeypot
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const who = whoIdx == null ? null : CONTACT_WHO[whoIdx];
  const p = PROBLEMS.find((x) => x.id === problem);
  const problemText = p ? p.q : problem === 'other' ? t('Something else', 'شيء ثاني') : '';
  const nm = name.trim();
  const co = company.trim();
  const body = [
    t('Hi Mila Knight,', 'مرحبًا ميلا نايت،'),
    '',
    nm ? `${t('Name', 'الاسم')}: ${nm}` : null,
    co ? `${t('Business', 'البزنس')}: ${co}` : null,
    `${t('We are', 'نحن')}: ${who || t('[type of business]', '[نوع البزنس]')}`,
    `${t('The problem', 'المشكلة')}: ${problemText || t('[pick one]', '[اختر وحدة]')}`,
    phone.trim() ? `${t('Phone', 'الجوال')}: ${phone.trim()}` : null,
    '',
    t("Let's talk.", 'خلّنا نتكلم.'),
  ]
    .filter((l) => l !== null)
    .join('\n');
  const ready = isPhone(phone);
  const wa = waHref(CONTACT.tel, body);

  const send = async (e) => {
    e.preventDefault();
    setTried(true);
    if (!ready) {
      e.currentTarget.querySelector('input[type="tel"]')?.focus();
      return;
    }
    if (status === 'sending') return;
    setStatus('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contact',
          name: nm,
          phone: phone.trim(),
          company: co,
          // In English for the team, whatever language the visitor used.
          business: whoIdx == null ? '' : content('en').CONTACT_WHO[whoIdx],
          need: problem === 'other' ? 'Something else' : content('en').PROBLEMS.find((x) => x.id === problem)?.q || '',
          page: window.location.href,
          lang,
          // No `plan` text: it repeats the fields above, in the visitor's language.
          website: trap,
        }),
      });
      setStatus(res.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  };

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
          <p className="lede">{t('Two quick choices and your number. It reaches us right away.', 'اختيارين سريعين ورقم جوالك، والطلب يوصلنا على طول.')}</p>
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
              <span className={'ct-status' + (ready || status === 'sent' ? ' on' : '')}>
                {status === 'sent' ? t('Sent', 'وصلنا') : ready ? t('Ready', 'جاهز') : t('Draft', 'مسودة')}
              </span>
            </div>

            {status === 'sent' ? (
              <div className="ct-done" aria-live="polite">
                <p className="d3">{t('Got it. Your brief is with us.', 'وصلنا طلبك.')}</p>
                <p className="mute">
                  {t("We'll call you within two working hours on ", 'بنتواصل معك خلال ساعتين عمل على ')}
                  <bdi dir="ltr">{phone.trim()}</bdi>.
                </p>
                <a className="tlink" href={wa} target="_blank" rel="noopener noreferrer">
                  {t("Can't wait? Message us on WhatsApp ", 'مستعجل؟ كلّمنا واتساب ')}
                  <span className="arr"><Icon name="ne" /></span>
                </a>
              </div>
            ) : (
              <form onSubmit={send} noValidate>
                {/* Honeypot: hidden from people, bots fill it and their lead is dropped. */}
                <input
                  type="text"
                  // A name autofill doesn't know: "website" got filled by browsers, which silently dropped real leads.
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
                <div className="ct-fields">
                  <label>
                    <span className="mono">{t('Your name', 'اسمك')}</span>
                    <input name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  </label>
                  <label>
                    <span className="mono">{t('Phone (required)', 'رقم الجوال (إجباري)')}</span>
                    <input
                      type="tel"
                      name="phone"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="+966 5x xxx xxxx"
                      aria-invalid={tried && !ready}
                      aria-describedby={tried && !ready ? 'contact-phone-error' : undefined}
                    />
                  </label>
                  <label>
                    <span className="mono">{t('Business name', 'اسم البزنس')}</span>
                    <input name="company" value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
                  </label>
                </div>
                {tried && !ready && <p id="contact-phone-error" className="gp-err" role="alert">{t('Please enter a valid phone number.', 'اكتب رقم جوال صحيح لو سمحت.')}</p>}

                <pre aria-live="polite">{body}</pre>

                <button className="btn ct-send" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? t('Sending…', 'جاري الإرسال…') : t('Send the brief ', 'أرسل الطلب ')}
                  <span className="arr"><Icon name="ne" /></span>
                </button>
                <a className="ct-wa" href={wa} target="_blank" rel="noopener noreferrer">
                  <Icon name="whatsapp" />
                  {t('Continue on WhatsApp', 'كمّل على واتساب')}
                </a>
                {status === 'error' ? (
                  <p className="gp-err" role="alert">
                    {t("It didn't go through. Please send it on WhatsApp instead.", 'ما قدرنا نرسل الطلب. كمّل على واتساب لو سمحت.')}
                  </p>
                ) : (
                  <p className="ct-note">{t('It reaches our team instantly. No email app needed.', 'يوصل لفريقنا فورًا، بدون تطبيق إيميل.')}</p>
                )}
              </form>
            )}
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
