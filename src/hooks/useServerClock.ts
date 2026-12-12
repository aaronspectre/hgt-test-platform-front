import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * The server's time on this device: a phone's clock may be minutes off, and everybody has to see
 * a question open and close at the same moment. `sync` takes a server time that came with an
 * answer (never one nginx kept) and when the request was sent; the quickest answer is the most
 * exact, so it is the one that counts.
 */
export function useServerClock() {
  const offset = useRef(0);
  const best = useRef(Infinity);

  const sync = useCallback((serverNow: string, sentAt: number) => {
    const receivedAt = Date.now();
    const trip = receivedAt - sentAt;
    if (trip > best.current) return;
    best.current = trip;
    offset.current = Date.parse(serverNow) - (sentAt + trip / 2);
  }, []);

  const now = useCallback(() => Date.now() + offset.current, []);
  return { sync, now };
}

/** The time `now` gives, read again every 100 ms while `running`. */
export function useTicking(now: () => number, running: boolean): number {
  const [time, setTime] = useState(now);
  useEffect(() => {
    if (!running) return undefined;
    const tick = () => setTime(now());
    tick();
    const timer = window.setInterval(tick, 100);
    return () => window.clearInterval(timer);
  }, [now, running]);
  return time;
}
