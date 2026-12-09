import type { FC } from 'react';
import { type LanguageCode, useI18n } from '../i18n.tsx';

// Each language is labelled in its own script, so it can be found without reading the current one
const LANGUAGES: { id: LanguageCode; short: string; name: string }[] = [
  { id: 'uz', short: 'UZ', name: "O'zbekcha" },
  { id: 'uz-cyrl', short: 'ЎЗ', name: 'Ўзбекча' },
  { id: 'ru', short: 'РУ', name: 'Русский' },
];

export const LanguageSelect: FC = () => {
  const { lang, setLang, t } = useI18n();

  return (
    <div role="group" aria-label={t('language.label')} className="inline-flex rounded border border-line-strong p-0.5">
      {LANGUAGES.map((language) => {
        const active = language.id === lang;
        return (
          <button
            key={language.id}
            type="button"
            lang={language.id === 'ru' ? 'ru' : 'uz'}
            title={language.name}
            aria-pressed={active}
            onClick={() => setLang(language.id)}
            className={`h-7 min-w-[34px] rounded-sm px-1.5 text-xs font-semibold transition-colors ${active
              ? 'bg-ink text-surface'
              : 'text-ink-2 hover:bg-sunken hover:text-ink'}`}
          >
            {language.short}
          </button>
        );
      })}
    </div>
  );
};
