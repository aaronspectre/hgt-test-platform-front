// While a test runs, leaving its page asks first and counts as a violation (REVIEW.md S6:
// src/pages/TestPage.tsx). Two things are not the person leaving and must not ask or count:
// the app's own redirects (signed out, the session gone), which go through leavePage, and
// the browser events of a page that is already closing, which FaceMonitoring would otherwise
// report as a tab switch on top of the leaving.

let redirecting = false;
let closing = false;

/** Go to `url` with a full page load, without the "leave the test?" question. */
export function leavePage(url: string) {
  redirecting = true;
  window.location.href = url;
}

export const isRedirecting = () => redirecting;

/** The page is being closed or reloaded (pagehide); cleared if the browser brings it back. */
export function markClosing(value: boolean) {
  closing = value;
}

export const isClosing = () => closing;
