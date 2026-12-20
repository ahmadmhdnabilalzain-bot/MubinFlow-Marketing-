// Variable-font axes are driven through CSS custom properties, so one
// style write per element moves every axis at once. Noto Sans Arabic
// (Latin subset) has weight and width; it has no optical-size axis.
export const AXES = {
  wght: [100, 900], wdth: [62.5, 100],
};

export function setAxes(el, v) {
  for (const k of Object.keys(v)) el.style.setProperty(`--${k}`, v[k]);
}

/**
 * Scale font-size so the word spans `box` exactly, whatever the axes are.
 * Width is read after the axes are written: one layout per frame.
 */
export function fitWidth(el, box, base = 100) {
  el.style.fontSize = `${base}px`;
  const w = el.getBoundingClientRect().width;
  if (w > 0) el.style.fontSize = `${(base * box.clientWidth) / w}px`;
}

/** Wrap each character in a span (Latin only: never use for Arabic). */
export function splitChars(el, given) {
  const text = given ?? el.textContent;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  return [...text].map((ch) => {
    const s = document.createElement('span');
    s.className = 'ch';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = ch === ' ' ? ' ' : ch;
    el.append(s);
    return s;
  });
}
