import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readJSON, writeJSON } from '../services/storage';
import { I18nContext } from './context';
import { translate, type Language, type TFunction } from './translate';

const KEY = 'fw.lang';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => readJSON<Language>(KEY, 'en'));

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    writeJSON(KEY, next);
    setLangState(next);
  }, []);

  const t = useCallback<TFunction>((key, params) => translate(lang, key, params), [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
