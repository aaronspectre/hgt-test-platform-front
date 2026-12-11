import type { FC } from 'react';

/**
 * The flame of the logo with the company name set in white in the display face, for graphite
 * surfaces (the side menu, the phone bar, the sign-in picture): the full logo has navy
 * lettering, which would not show there. The flame glows a little.
 */
export const Brand: FC<{ appName?: string; compact?: boolean }> = ({ appName, compact = false }) => (
  <span className="flex items-center gap-3">
    <img src="/favicon-lpg-trade.png" alt=""
      className={`${compact ? 'h-8 w-8' : 'h-10 w-10'} drop-shadow-[0_0_14px_rgb(249_115_22/0.45)]`} />
    <span className="leading-tight">
      <span className={`block font-display font-bold tracking-[-0.005em] text-white ${compact ? 'text-[17px]' : 'text-[20px]'}`}>LPG-Trade</span>
      {appName && <span className="mt-0.5 block text-xs text-white/55">{appName}</span>}
    </span>
  </span>
);
