// Page options from the address: language, frozen time, fixed cursor.
const q = new URLSearchParams(location.search);

export const lang = q.get('lang') === 'ar' ? 'ar' : 'en';
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  || q.has('still');
export const freeze = q.has('t') ? parseFloat(q.get('t')) : null;
export const fixedMouse = q.has('mouse')
  ? q.get('mouse').split(',').map(Number) : null;
export const coarse = matchMedia('(pointer: coarse)').matches;
export const INTRO_END = 1.8;
export const fixedScroll = q.has('scroll') ? parseFloat(q.get('scroll')) : null;
