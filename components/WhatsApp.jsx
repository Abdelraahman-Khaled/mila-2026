'use client';

import Icon from './Icon';
import { useContent, useLang } from './lang';
import { tr } from '@/lib/i18n';
import { waHref, waMessage } from '@/lib/whatsapp';

/**
 * WhatsApp link with a message prefilled for the current page.
 * - variant "head":  compact button in the header
 * - variant "float": round button fixed to the bottom corner on every page
 */
export default function WhatsApp({ path = '/', variant = 'float', hidden = false }) {
  const lang = useLang();
  const t = tr(lang);
  const { CONTACT } = useContent();
  const label = t('Chat with us on WhatsApp', 'كلّمنا على واتساب');
  return (
    <a
      className={variant === 'head' ? 'wa-head' : 'wa-float'}
      href={waHref(CONTACT.tel, waMessage(path, lang))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      data-cursor={variant === 'float' ? t('Chat', 'راسلنا') : undefined}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
    >
      <Icon name="whatsapp" />
      {variant === 'head' && <span>{t('WhatsApp', 'واتساب')}</span>}
    </a>
  );
}
