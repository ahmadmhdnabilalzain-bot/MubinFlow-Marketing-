// What a visit never does, held by code: nothing is typed into a form,
// nothing is sent or bought, and a site that turns automated visitors
// away is left alone.

const PAY = 'pay now|place (your )?order|confirm (and )?pay|'
  + 'complete (my )?(order|purchase)|send message|submit';

/** Runs in the page: why a click at (x, y) must not happen, or ''. */
export const clickRefusal = (x, y) => `(() => {
  const at = document.elementFromPoint(${x}, ${y});
  const b = at && at.closest('button, input, a, [role=button]');
  if (!b) return '';
  const form = b.closest('form');
  const kind = (b.getAttribute('type') || '').toLowerCase();
  if (kind === 'file') return 'it opens a file upload';
  if (form && (kind === 'submit' || kind === 'image'
    || (b.tagName === 'BUTTON' && !kind))) return 'it sends a form';
  const words = (b.innerText || b.value || '').trim();
  return /^(${PAY})\\b/i.test(words) ? 'it sends or pays' : '';
})()`;

/** Runs in the page: whether the keys would land in a field. */
export const IN_FIELD = `(() => {
  const a = document.activeElement;
  return Boolean(a && (a.matches('input, textarea, select')
    || a.isContentEditable || a.closest('form')
    || a.tagName === 'IFRAME'));
})()`;

const WALL = new RegExp('just a moment|attention required|access denied|'
  + 'captcha|are you (a )?human|verify(ing)? (you|that you)|request blocked',
'i');
const TURNED_AWAY = new Set([401, 403, 429, 451, 503]);

/** Why a page counts as refusing us, or ''. */
export function refusedBy({ status, title }) {
  if (TURNED_AWAY.has(status)) return `it answered ${status}`;
  return WALL.test(title ?? '') ? `it shows "${title}"` : '';
}

const LOCAL = new RegExp('^(localhost|.*\\.local|.*\\.internal|\\[.*\\]|'
  + '0\\.0\\.0\\.0|127\\.|10\\.|192\\.168\\.|169\\.254\\.|'
  + '172\\.(1[6-9]|2\\d|3[01])\\.)', 'i');

/** A public web address only. */
export function publicUrl(text) {
  const u = new URL(/^[a-z]+:/i.test(text) ? text : `https://${text}`);
  if (!['http:', 'https:'].includes(u.protocol)) {
    throw new Error('only web addresses are opened');
  }
  if (LOCAL.test(u.hostname)) throw new Error('that address is not public');
  return u.href;
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export const MIN_FPS = 40;

/** Why this machine may not record, or ''. */
export function drawRefusal({ renderer, fps, shown }) {
  if (!renderer || SOFTWARE.test(renderer) || !/nvidia/i.test(renderer)) {
    return `the page is drawn by software (${renderer || 'no WebGL'})`;
  }
  if (!(fps >= MIN_FPS)) {
    return `a light page runs at ${fps} frames a second, under ${MIN_FPS}`;
  }
  if (!(shown >= MIN_FPS)) {
    return `the screen shows ${shown} new frames a second, under ${MIN_FPS}`;
  }
  return '';
}
