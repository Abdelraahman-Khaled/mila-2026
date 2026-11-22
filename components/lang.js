'use client';

import { createContext, useContext } from 'react';
import { content } from '@/lib/content';
import { localize, tr } from '@/lib/i18n';

export const LangContext = createContext('en');

/** Current language ("en" | "ar"), provided by Shell from the URL. */
export const useLang = () => useContext(LangContext);
/** const t = useT(); t('Work', 'أعمالنا') */
export const useT = () => tr(useLang());
/** Localized site content (PROJECTS, SERVICES, getSector, ...). */
export const useContent = () => content(useLang());
/** Localizes an internal path for the current language. */
export const useHref = () => {
  const lang = useLang();
  return (path) => localize(path, lang);
};
