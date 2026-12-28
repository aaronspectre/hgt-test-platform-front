import type { FC } from 'react';
import { useI18n } from '../../i18n';

/**
 * The site's logo (owner, 2026-12-28: "LPG trade малака платформаси"): the flame, the company and
 * under it what the site is, in the site's language. `graphite` is for the side menu, which is dark
 * in both themes, and its flame glows a little; `page` follows the theme. `compact` is for
 * narrow bars, where the second line wraps if it has to. The company's own logo with its full name
 * is a picture on the certificate, which the server draws.
 */
export const Brand: FC<{ tone?: 'graphite' | 'page'; compact?: boolean; className?: string }> = ({ tone = 'page', compact = false, className = '' }) => {
  const { t } = useI18n();
  const onGraphite = tone === 'graphite';
  return (
    <span className={`flex items-center ${compact ? 'gap-2' : 'gap-3'} ${className}`}>
      <img src="/favicon-lpg-trade.png" alt=""
        className={`shrink-0 ${compact ? 'h-8 w-8' : 'h-10 w-10'} ${onGraphite ? 'drop-shadow-[0_0_14px_rgb(249_115_22/0.45)]' : ''}`} />
      <span className={`min-w-0 leading-tight ${compact ? '' : 'whitespace-nowrap'}`}>
        <span className={`block font-sans font-bold tracking-[-0.01em] ${onGraphite ? 'text-white' : 'text-ink'} ${compact ? 'text-[15px]' : 'text-[17px]'}`}>LPG Trade</span>
        <span className={`block ${onGraphite ? 'text-white/55' : 'text-ink-2'} ${compact ? 'text-[11px]' : 'mt-0.5 text-xs'}`}>{t('shell.appName')}</span>
      </span>
    </span>
  );
};
