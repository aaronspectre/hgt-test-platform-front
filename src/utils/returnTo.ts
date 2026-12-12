// The page someone came for while signed out, so that signing in (or registering first) ends
// there: a live quiz's QR code leads to /quiz/<code>. Kept for this tab only.
const KEY = 'returnTo';

// Pages about one person: whoever signs in next on this computer may be somebody else
const PERSONAL = ['/test', '/session/', '/login', '/register'];

export function rememberReturnTo(path: string = window.location.pathname + window.location.search) {
  if (path === '/' || PERSONAL.some((start) => path.startsWith(start))) return;
  sessionStorage.setItem(KEY, path);
}

export const forgetReturnTo = () => sessionStorage.removeItem(KEY);

/** Where to go after signing in: the remembered page, once, or the start page. */
export function takeReturnTo(): string {
  const path = sessionStorage.getItem(KEY);
  forgetReturnTo();
  // An address of this site only
  return path && /^\/(?![/\\])/.test(path) ? path : '/';
}
