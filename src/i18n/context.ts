import { createContext, useContext } from 'react';
import { translate, type Language, type TFunction } from './translate';

export interface I18nValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TFunction;
}

export const I18nContext = createContext<I18nValue>({
  lang: 'en',
  setLang: () => undefined,
  t: (key, params) => translate('en', key, params),
});

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
