// What the page says about every piece of read text in a frame: its
// words, where each sits, its size, colour and how visible it is.
// Written as source text because it runs inside the page.

export interface Word {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextBox {
  clip: string;
  key: string;
  text: string;
  color: string;
  /** Computed font size in canvas pixels. */
  size: number;
  /** Product of the opacities from the box up to the page. */
  opacity: number;
  x: number;
  y: number;
  w: number;
  h: number;
  words: Word[];
}

export const PROBE_JS = `(() => {
  const out = [];
  document.querySelectorAll('[data-ink]').forEach((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const b = range.getBoundingClientRect();
    const words = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.nodeValue || '';
      const re = /\\S+/g;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const q = r.getBoundingClientRect();
        words.push({ text: m[0], x: q.x, y: q.y, w: q.width, h: q.height });
      }
    }
    let opacity = 1;
    for (let e = el; e; e = e.parentElement) {
      opacity *= Number(getComputedStyle(e).opacity);
    }
    const cs = getComputedStyle(el);
    const clip = el.closest('[data-clip]');
    out.push({ clip: clip ? clip.dataset.clip : '',
      key: el.dataset.key || '', text: el.textContent || '',
      color: cs.color, size: parseFloat(cs.fontSize), opacity,
      x: b.x, y: b.y, w: b.width, h: b.height, words });
  });
  return out;
})()`;
