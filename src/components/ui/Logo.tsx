import type { FC } from 'react';

/**
 * The full LPG-Trade logo, flame and lettering. The original has navy lettering, which disappears on the
 * dark theme's dark background, so the dark theme shows a copy with light lettering (logo-lpg-trade-dark.png, same
 * size; the flame is unchanged). The theme attribute switches them in CSS, so the right one is there
 * from the first paint. The certificate keeps the original: it is always printed on light paper.
 */
export const Logo: FC<{ className?: string }> = ({ className = 'h-9 w-auto' }) => (
  <>
    <img src="/logo-lpg-trade.png" alt="LPG-Trade" className={`${className} dark:hidden`} />
    <img src="/logo-lpg-trade-dark.png" alt="LPG-Trade" className={`${className} hidden dark:block`} />
  </>
);
