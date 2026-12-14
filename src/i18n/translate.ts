import { en, type TranslationKey } from './en';
import { ny } from './ny';

export type Language = 'en' | 'ny';
export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ny', label: 'Chichewa' },
];

export type Params = Record<string, string | number>;
export type TFunction = (key: TranslationKey, params?: Params) => string;

const dictionaries: Record<Language, Partial<Record<TranslationKey, string>>> = { en, ny };

/** Pure translate function; falls back to English for missing keys. */
export function translate(lang: Language, key: TranslationKey, params?: Params): string {
  const template = dictionaries[lang][key] ?? en[key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
