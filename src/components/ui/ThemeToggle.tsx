import type { FC } from 'react';
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme';

/** Switches between the light and the dark theme; the choice is remembered on this device. */
export const ThemeToggle: FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useI18n();
  const { mode, toggle } = useTheme();
  const label = mode === 'dark' ? t('theme.toLight') : t('theme.toDark');

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label}
      className={`btn btn-ghost btn-icon btn-sm ${className}`}>
      {mode === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  );
};
