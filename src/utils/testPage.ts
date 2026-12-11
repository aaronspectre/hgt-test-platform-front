/**
 * One page at a time (owner, 2026-12-11: "only 1 session is allowed"). The test page opens
 * its test under an id of its own (POST /api/sessions/<id>/open-page/) and names itself in
 * the X-Test-Page header of every request; the server refuses the test's requests from any
 * other page with 409 "opened_elsewhere". The id lives in memory only: a reload or a
 * duplicated tab is a new page and takes the test over, the page it replaced stops.
 */

export const TEST_PAGE_HEADER = 'X-Test-Page';
export const OPENED_ELSEWHERE = 'test-opened-elsewhere';

let current: string | null = null;

/** A new id for this page: up to 40 letters, digits or dashes. */
export function newPageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** This page holds a test from now on (null: it holds none). */
export function setTestPage(pageId: string | null) {
  current = pageId;
}

/** The id to send with the test's requests, if this page holds a test. */
export function testPageId(): string | null {
  return current;
}

/** The server said another page holds the test: the test page stops (TestPage listens). */
export function reportOpenedElsewhere() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(OPENED_ELSEWHERE));
}
