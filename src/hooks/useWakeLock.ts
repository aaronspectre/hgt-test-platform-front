import { useEffect } from 'react';

type Lock = { release: () => Promise<void> };

/** Keeps the screen from going dark while `active`, on browsers that can. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    const wakeLock = (navigator as { wakeLock?: { request: (type: 'screen') => Promise<Lock> } }).wakeLock;
    if (!active || !wakeLock) return undefined;
    let lock: Lock | null = null;
    let over = false;
    const ask = () => {
      // The browser drops it whenever the page is hidden
      if (document.visibilityState !== 'visible') return;
      wakeLock.request('screen').then((given) => {
        if (over) given.release().catch(() => undefined);
        else lock = given;
      }).catch(() => undefined);
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', ask);
      lock?.release().catch(() => undefined);
    };
  }, [active]);
}
