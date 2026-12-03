'use client';

import Img from '@/components/Img';
import Link from '@/components/Link';
import FinalCta from '@/components/FinalCta';
import Icon from '@/components/Icon';
import { useContent, useLang } from '@/components/lang';
import { tr } from '@/lib/i18n';

export default function ApproachPage() {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT } = useContent();

  const PRINCIPLES = [
    [
      t('Move 1 · Read the board.', 'النقلة 1 · اقرأ السوق.'),
      t('Every engagement starts with the business question, not the content calendar.', 'كل تعاون يبدأ بسؤال البزنس، مو بجدول المحتوى.'),
      1,
    ],
    [
      t('Move 2 · Find the move.', 'النقلة 2 · اختر النقلة.'),
      t('One well-chosen move beats ten channels running at half strength.', 'نقلة واحدة مدروسة أقوى من عشر قنوات شغالة بنص طاقتها.'),
      2,
    ],
    [
      t('Move 3 · Checkmate.', 'النقلة 3 · كش ملك.'),
      t(
        'We measure what the business feels: page-one rankings, enquiries, conversations.',
        'نقيس اللي ينعكس على البزنس: الظهور في الصفحة الأولى، الاستفسارات، والمحادثات.',
      ),
      3,
    ],
  ];

  return (
    <>
      <section className="env-red">
        <div className="wrap phead ap-head">
          <p className="mono" style={{ color: 'var(--ink-3)' }}>
            {t('About · Our approach', 'من نحن · منهجنا')}
          </p>
          <h1 className="d1">
            {t('Marketing.', 'تسويق.')}
            <br />
            <em>{t('With A Business Mind.', 'بعقلية بزنس.')}</em>
          </h1>
          <p className="lede" style={{ fontWeight: 600 }}>
            {t(
              `Where creativity meets strategy. For ${CONTACT.years} years, from ${CONTACT.base}, we've helped brands grow through strong marketing and smart business solutions.`,
              `حيث يلتقي الإبداع بالاستراتيجية. من ${CONTACT.years} سنوات، ومن ${CONTACT.base}، نساعد العلامات تنمو بتسويق قوي وحلول بزنس ذكية.`,
            )}
          </p>
        </div>
      </section>

      <section className="sec env-paper">
        <div className="wrap facts-big">
          <div className="rv" style={{ gridColumn: '1 / span 3' }}>
            <b>{CONTACT.years}</b>
            <p className="mono" style={{ marginTop: 10 }}>
              {t('Years in practice', 'سنوات خبرة')}
            </p>
          </div>
          <div className="rv" style={{ gridColumn: '5 / span 3', marginTop: 50, '--d': '.1s' }}>
            <b>{CONTACT.markets.length}</b>
            <p className="mono" style={{ marginTop: 10 }}>
              {t('Markets · ', 'أسواق · ')}
              {CONTACT.markets.join(t(', ', '، '))}
            </p>
          </div>
          <div className="rv" style={{ gridColumn: '9 / span 4', marginTop: 100, '--d': '.2s' }}>
            <b>{t('Riyadh', 'الرياض')}</b>
            <p className="mono" style={{ marginTop: 10 }}>
              {t('Base · Olaya District', 'المقر · حي العليا')}
            </p>
          </div>
        </div>
      </section>

      <section className="sec env-ink">
        <div className="wrap">
          <div className="grid" style={{ rowGap: 40, marginBottom: 'clamp(80px,10vw,140px)' }}>
            <figure style={{ gridColumn: '1 / span 5' }} className="rv">
              <Img
                name="knight-photo"
                alt={t('The Mila Knight chess knight', 'حصان الشطرنج الخاص بميلا نايت')}
                style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover' }}
                loading="lazy"
                sizes="(max-width: 860px) 100vw, 42vw"
              />
              <figcaption className="mono mute" style={{ marginTop: 12 }}>
                {t("The only piece that doesn't move in a straight line.", 'القطعة الوحيدة اللي ما تمشي في خط مستقيم.')}
              </figcaption>
            </figure>
            <div style={{ gridColumn: '7 / span 6', alignSelf: 'center' }}>
              <h2 className="d2 rv">{t('Our name is a way of moving.', 'اسمنا طريقة في الحركة.')}</h2>
              <p className="lede mute rv" style={{ marginTop: 30, '--d': '.1s' }}>
                {t(
                  "A knight jumps where others can't, and arrives from an angle nobody was watching. That's the brief we give ourselves on every account.",
                  'الحصان يقفز وين غيره ما يقدر، ويوصل من زاوية محد كان منتبه لها. وهذا البريف اللي نعطيه لأنفسنا مع كل عميل.',
                )}
              </p>
            </div>
          </div>
          <header className="shead">
            <p className="mono">{t('How we work', 'كيف نشتغل')}</p>
          </header>
          <div className="principles">
            {PRINCIPLES.map(([title, text, n]) => (
              <div key={n} className="principle rv" style={{ '--c': n }}>
                <h3 className="d3">{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="grid" style={{ marginTop: 'clamp(80px,10vw,140px)', rowGap: 30 }}>
            <div style={{ gridColumn: '1 / span 6' }} className="rv">
              <p className="mono red" style={{ marginBottom: 14 }}>
                {t('Our mission', 'رسالتنا')}
              </p>
              <p style={{ fontSize: 22, lineHeight: 1.45 }}>
                {t(
                  'Connect brands with their audiences through effective, tailored strategies that drive real engagement and sustainable growth.',
                  'نربط العلامات بجمهورها باستراتيجيات فعّالة ومفصّلة على مقاسها، تصنع تفاعلًا حقيقيًا ونموًا مستدامًا.',
                )}
              </p>
            </div>
            <div style={{ gridColumn: '7 / span 6' }} className="rv">
              <p className="mono red" style={{ marginBottom: 14 }}>
                {t('Our solutions', 'حلولنا')}
              </p>
              <p style={{ fontSize: 22, lineHeight: 1.45 }}>
                {t(
                  'Tailored marketing that reaches people effectively, strengthens brand presence and delivers measurable, lasting results.',
                  'تسويق مفصّل يوصل للناس بفعالية، يقوّي حضور العلامة، ويحقق نتائج قابلة للقياس وتدوم.',
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec env-deep">
        <div className="wrap grid" style={{ rowGap: 40 }}>
          <div style={{ gridColumn: '1 / span 4' }}>
            <p className="mono mute" style={{ marginBottom: 18 }}>
              {t('Healthcare partners', 'شركاؤنا في القطاع الصحي')}
            </p>
            <h2 className="d3">{t('Doctors, clinics and medical brands across Saudi Arabia.', 'أطباء وعيادات وعلامات طبية في كل السعودية.')}</h2>
            <p style={{ marginTop: 28 }}>
              <Link to="/work" className="tlink">
                {t('See their work ', 'شوف أعمالهم ')}
                <span className="arr"><Icon name="ne" /></span>
              </Link>
            </p>
          </div>
          <Img
            name="partners-health"
            className="partners-img rv"
            style={{ gridColumn: '6 / span 7' }}
            alt={t(
              'Healthcare partner logos including Dr. Mohammed Balhareth, Dr. Abdulrahman Al-Saigh, Abdullah Almunifi, NeuSkin Clinic, Qawam and ReMedium KSA',
              'شعارات شركائنا في القطاع الصحي، منهم د. محمد بالحارث، د. عبدالرحمن الصايغ، د. عبدالله المنيفي، عيادات نيوسكن، قوام وريميديوم السعودية',
            )}
            loading="lazy"
            sizes="(max-width: 860px) 100vw, 58vw"
          />
        </div>
      </section>

      <FinalCta />
    </>
  );
}
