// A click announces where we are going so the camera can start its
// flight while the old text is still leaving.
export const INTENT = 'route-intent';

export function announceIntent(href: string) {
  window.dispatchEvent(new CustomEvent(INTENT, { detail: href }));
}
