// Module 9: reduced motion. One flag the whole app reads. When true:
// static camera, one composed still, no smooth scroll, no reveals.
import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';
const forced = () =>
  new URLSearchParams(location.search).get('motion') === 'reduce';

function query(): MediaQueryList {
  return window.matchMedia(QUERY);
}

export function isReducedMotion(): boolean {
  return forced() || query().matches;
}

function subscribe(fn: () => void): () => void {
  const mq = query();
  mq.addEventListener('change', fn);
  return () => mq.removeEventListener('change', fn);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, isReducedMotion, () => false);
}
