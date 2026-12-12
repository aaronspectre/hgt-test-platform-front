// The page inside Telegram (a Web App). Telegram opens it with the person's signed data in the
// address; its script adds what a page may do to the window around it.

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  enableClosingConfirmation?: () => void;
  disableClosingConfirmation?: () => void;
}

const webApp = (): TelegramWebApp | undefined =>
  (window as { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;

// Read at once, before anything changes the address
const initData = new URLSearchParams(window.location.hash.slice(1)).get('tgWebAppData') ?? '';

/** The signed data the server checks; empty when the page was not opened by the bot. */
export const telegramInitData = () => initData;

/** Loads Telegram's script. The form works without it, so a failure is nothing to speak of. */
export function setUpTelegram() {
  if (!initData || webApp()) return;
  const script = document.createElement('script');
  script.src = 'https://telegram.org/js/telegram-web-app.js';
  script.async = true;
  script.onload = () => {
    webApp()?.ready();
    webApp()?.expand();
  };
  document.head.appendChild(script);
}

/** Asks before the window is closed while a form is half filled in. */
export function confirmClosing(ask: boolean) {
  if (ask) webApp()?.enableClosingConfirmation?.();
  else webApp()?.disableClosingConfirmation?.();
}

export const canCloseTelegram = () => !!webApp();
export const closeTelegram = () => webApp()?.close();
