import type { FC } from 'react';
import { type LanguageCode, useI18n } from '../i18n.tsx';

// Each language is labelled in its own script, so it can be found without reading the current one
const LANGUAGES: { id: LanguageCode; short: string; name: string }[] = [
  { id: 'uz', short: 'UZ', name: "O'zbekcha" },
  { id: 'uz-cyrl', short: 'ЎЗ', name: 'Ўзбекча' },
  { id: 'ru', short: 'РУ', name: 'Русский' },
];

interface Props {
  /** 'dark' for the charcoal sidebar, which stays dark in both themes */
  tone?: 'default' | 'dark';
  className?: string;
}

export const LanguageSelect: FC<Props> = ({ tone = 'default', className = '' }) => {
  const { lang, setLang, t } = useI18n();
  const onDark = tone === 'dark';

  return (
    <div role="group" aria-label={t('language.label')}
      className={`inline-flex rounded-control p-0.5 ${onDark ? 'bg-white/10' : 'bg-sunken'} ${className}`}>
      {LANGUAGES.map((language) => {
        const active = language.id === lang;
        const look = onDark
          ? active ? 'bg-white text-charcoal shadow-sm' : 'text-white/70 hover:text-white'
          : active ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink';
        return (
          <button
            key={language.id}
            type="button"
            lang={language.id === 'ru' ? 'ru' : 'uz'}
            title={language.name}
            aria-pressed={active}
            onClick={() => setLang(language.id)}
            className={`h-7 min-w-[38px] flex-1 rounded-[6px] px-2 text-xs font-semibold transition-colors ${look}`}
          >
            {language.short}
          </button>
        );
      })}
    </div>
  );
};
