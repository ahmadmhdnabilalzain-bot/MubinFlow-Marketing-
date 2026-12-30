// Kinetic transcript: words rise in as they are recognised. Existing
// words are updated in place so a growing interim result does not
// replay every animation. Decorative: the textarea holds the real text.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function kinetic(root, text) {
  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const spans = [...root.children];
  words.forEach((w, i) => {
    if (spans[i]) {
      if (spans[i].textContent !== w + ' ') spans[i].textContent = w + ' ';
      return;
    }
    const s = document.createElement('span');
    s.textContent = w + ' ';
    root.append(s);
    if (!reduced) {
      s.animate([{ transform: 'translateY(.5em)', opacity: 0 },
        { transform: 'none', opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  });
  spans.slice(words.length).forEach((s) => s.remove());
}
