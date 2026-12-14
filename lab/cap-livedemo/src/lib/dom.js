// Tiny DOM helpers shared by the three demos. No framework.

/** Create an element: h('button', {class: 'x', onclick}, 'Text'). */
export function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === false || val == null) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), val);
    else node.setAttribute(key, val === true ? '' : val);
  }
  node.append(...kids.flat().filter((k) => k != null));
  return node;
}

/** SVG variant of h(). */
export function s(tag, attrs = {}, ...kids) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val != null) node.setAttribute(key, val);
  }
  node.append(...kids);
  return node;
}

/** Speak a message to screen readers through a polite live region. */
export function announce(region, message) {
  region.textContent = '';
  // A new text node on the next frame makes readers re-announce.
  requestAnimationFrame(() => { region.textContent = message; });
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
