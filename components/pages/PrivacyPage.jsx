import { content } from '@/lib/content';
import { tr } from '@/lib/i18n';

// Written for what the site does today: no analytics or advertising cookies,
// no account, and forms that open the visitor's own email or WhatsApp.
// Update it if tracking (Google Analytics, Meta Pixel...) or a server-side form is added.
const UPDATED = { en: 'November 2026', ar: 'نوفمبر 2026' };

export default function PrivacyPage({ lang = 'en' }) {
  const t = tr(lang);
  const { CONTACT } = content(lang);
  const email = (
    <a href={'mailto:' + CONTACT.email} dir="ltr">
      {CONTACT.email}
    </a>
  );

  const sections = [
    {
      h: t('Who we are', 'من نحن'),
      body: (
        <p>
          {t('Mila Knight is a marketing agency based in Riyadh, Saudi Arabia. ', 'ميلا نايت وكالة تسويق مقرها الرياض، المملكة العربية السعودية. ')}
          {t('Commercial registration no. ', 'رقم السجل التجاري: ')}
          <bdi dir="ltr">{CONTACT.cr}</bdi>
          {t(', VAT no. ', '، رقم التسجيل الضريبي: ')}
          <bdi dir="ltr">{CONTACT.vat}</bdi>
          {t(
            '. This policy explains what we collect through mila-knight.com and what we do with it.',
            '. توضح هذه السياسة البيانات اللي نجمعها عبر موقع mila-knight.com وكيف نستخدمها.',
          )}
        </p>
      ),
    },
    {
      h: t('What we collect', 'البيانات اللي نجمعها'),
      body: (
        <ul>
          <li>
            {t(
              'What you choose to send us: your name, phone number, email address and details about your business, when you contact us by email, WhatsApp or phone, or request a free game plan.',
              'البيانات اللي ترسلها لنا بنفسك: اسمك ورقم جوالك وإيميلك وتفاصيل عن نشاطك، لما تتواصل معنا بالإيميل أو واتساب أو الاتصال، أو تطلب خطة لعب مجانية.',
            )}
          </li>
          <li>
            {t(
              'Technical data that any website receives, such as your IP address, browser type and the pages you open. Our hosting provider keeps it in standard server logs for security and to keep the site running.',
              'بيانات تقنية يستقبلها أي موقع، مثل عنوان IP ونوع المتصفح والصفحات اللي تفتحها. يحتفظ بها مزوّد الاستضافة في سجلات الخادم المعتادة لأغراض الأمان وتشغيل الموقع.',
            )}
          </li>
        </ul>
      ),
    },
    {
      h: t('How we use it', 'كيف نستخدمها'),
      body: (
        <ul>
          <li>{t('To reply to you and prepare the plan or proposal you asked for.', 'للرد عليك وتجهيز الخطة أو العرض اللي طلبته.')}</li>
          <li>{t('To deliver and manage the work if you become a client.', 'لتنفيذ العمل وإدارته إذا صرت عميلًا لنا.')}</li>
          <li>{t('To keep the website secure and working properly.', 'للحفاظ على أمان الموقع وعمله بشكل سليم.')}</li>
        </ul>
      ),
    },
    {
      h: t('Cookies', 'ملفات تعريف الارتباط (الكوكيز)'),
      body: (
        <p>
          {t(
            'We do not use advertising or analytics cookies. The site stores one small value in your browser for the current visit only, so the opening animation does not replay on every page.',
            'لا نستخدم كوكيز إعلانية أو تحليلية. يحفظ الموقع قيمة صغيرة واحدة في متصفحك خلال الزيارة الحالية فقط، حتى لا تتكرر الحركة الافتتاحية في كل صفحة.',
          )}
        </p>
      ),
    },
    {
      h: t('Sharing', 'المشاركة مع أطراف أخرى'),
      body: (
        <p>
          {t(
            'We do not sell or rent your data. We only share it with the services we use to run our business, such as our email, WhatsApp and hosting providers, and only as far as they need it, or when the law requires it.',
            'لا نبيع بياناتك ولا نؤجرها. نشاركها فقط مع الخدمات اللي نستخدمها لتشغيل أعمالنا، مثل مزوّدي البريد الإلكتروني وواتساب والاستضافة، وبالقدر اللي يحتاجونه فقط، أو إذا طلب النظام ذلك.',
          )}
        </p>
      ),
    },
    {
      h: t('How long we keep it', 'مدة الاحتفاظ'),
      body: (
        <p>
          {t(
            'We keep your messages for as long as we need them to work with you, then delete them, unless the law requires us to keep them longer.',
            'نحتفظ برسائلك طوال المدة اللي نحتاجها للعمل معك، ثم نحذفها، إلا إذا تطلّب النظام الاحتفاظ بها مدة أطول.',
          )}
        </p>
      ),
    },
    {
      h: t('Your rights', 'حقوقك'),
      body: (
        <p>
          {t(
            'Under the Saudi Personal Data Protection Law you can ask to see the data we hold about you, correct it, or have it deleted. Write to ',
            'بموجب نظام حماية البيانات الشخصية في المملكة العربية السعودية، يحق لك طلب الاطلاع على بياناتك اللي عندنا أو تصحيحها أو حذفها. راسلنا على ',
          )}
          {email}
          {t(' and we will reply within 30 days.', ' ونرد عليك خلال 30 يومًا.')}
        </p>
      ),
    },
    {
      h: t('Changes', 'التعديلات'),
      body: (
        <p>
          {t(
            'If we change this policy, we will update this page and the date below.',
            'إذا عدّلنا هذه السياسة، نحدّث هذه الصفحة والتاريخ المذكور أدناه.',
          )}
        </p>
      ),
    },
  ];

  return (
    <>
      <section className="env-ink">
        <div className="wrap phead">
          <p className="mono">{t('Legal', 'قانوني')}</p>
          <h1 className="d1">{t('Privacy policy', 'سياسة الخصوصية')}</h1>
        </div>
      </section>
      <section className="env-paper sec">
        <div className="wrap">
          <div className="legal-doc">
            {sections.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.body}
              </section>
            ))}
            <p className="mono mute">
              {t('Last updated: ', 'آخر تحديث: ')}
              {UPDATED[lang] || UPDATED.en}
              {' · '}
              <span className="legal-mail">{email}</span>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
