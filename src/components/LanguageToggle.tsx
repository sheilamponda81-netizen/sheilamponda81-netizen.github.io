import { useI18n } from '../i18n/context';
import { LANGUAGES } from '../i18n/translate';

export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-toggle" role="group" aria-label={t('nav.language')}>
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          className={lang === l.code ? 'is-active' : undefined}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
        >
          {l.code === 'en' ? 'EN' : 'NY'}
          <span className="sr-only"> {l.label}</span>
        </button>
      ))}
    </div>
  );
}
