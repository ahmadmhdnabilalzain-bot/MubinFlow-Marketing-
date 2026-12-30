// Functions that run inside the built page (page.evaluate). Each one is
// self-contained: it uses only its argument and browser globals.

/** Every letter the page lays out, in reading order, with its box. */
export function collectGlyphs() {
  // content skipped until it is near is there for a reader who scrolls
  for (const el of document.querySelectorAll('*')) {
    if (getComputedStyle(el).contentVisibility === 'auto') {
      el.style.contentVisibility = 'visible';
    }
  }
  const walker = document.createTreeWalker(document.body, 4);
  const range = document.createRange();
  const nodes = [];
  const glyphs = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const style = n.parentElement && getComputedStyle(n.parentElement);
    range.selectNodeContents(n);
    const whole = range.getBoundingClientRect();
    if (!style || whole.width <= 0 || whole.height <= 0) continue;
    const node = nodes.push(n) - 1;
    const size = parseFloat(style.fontSize);
    let at = 0;
    for (const c of n.data) {
      range.setStart(n, at);
      range.setEnd(n, at + c.length);
      const r = range.getBoundingClientRect();
      glyphs.push({ c, node, at, size, x: r.left + scrollX,
        y: r.top + scrollY, w: r.width, h: r.height });
      at += c.length;
    }
  }
  window.unsaidNodes = nodes;
  return glyphs;
}

/** Scrolls up or down to the letters, as a reader does: never sideways. */
export function scrollToGlyphs(keys) {
  const range = document.createRange();
  const tops = keys.map(({ node, at }) => {
    range.setStart(window.unsaidNodes[node], at);
    range.setEnd(window.unsaidNodes[node], at + 1);
    return range.getBoundingClientRect().top + scrollY;
  });
  const middle = (Math.min(...tops) + Math.max(...tops)) / 2;
  scrollTo({ left: 0, top: middle - innerHeight / 2, behavior: 'instant' });
}

/** Animations brought to rest, then the letters' boxes on the screen; null
 * where one of them is not on it. */
export function boxesAtRest(keys) {
  for (const a of document.getAnimations()) {
    try { a.finish(); } catch { a.cancel(); }
  }
  for (const v of document.querySelectorAll('video')) v.pause();
  const range = document.createRange();
  const boxes = keys.map(({ node, at, length }) => {
    range.setStart(window.unsaidNodes[node], at);
    range.setEnd(window.unsaidNodes[node], at + length);
    return range.getBoundingClientRect();
  });
  const off = boxes.some((r) => r.left < -1 || r.right > innerWidth + 1
    || r.top < -1 || r.bottom > innerHeight + 1);
  return off ? null : boxes.map((r) => ({ x: r.left, y: r.top,
    w: r.width, h: r.height }));
}

/** The letters' own paint taken away, and nothing else. */
export function hideGlyphs(keys) {
  for (const { node } of keys) {
    let el = window.unsaidNodes[node].parentElement;
    el.dataset.unsaid = '';
    // gradient letters are painted by the background behind them
    for (; el; el = el.parentElement) {
      if (getComputedStyle(el).webkitBackgroundClip === 'text') {
        el.dataset.unsaidClip = '';
      }
    }
  }
  const none = 'color:transparent!important;fill:transparent!important;'
    + '-webkit-text-fill-color:transparent!important;'
    + '-webkit-text-stroke-color:transparent!important;'
    + 'stroke:transparent!important;text-shadow:none!important;'
    + 'text-decoration-color:transparent!important;transition:none!important';
  const style = document.createElement('style');
  style.id = 'unsaid';
  style.textContent = `[data-unsaid],[data-unsaid]::first-letter,`
    + `[data-unsaid]::first-line{${none}}`
    + '[data-unsaid-clip]{background:none!important}';
  document.head.append(style);
}

export function showGlyphs() {
  document.getElementById('unsaid')?.remove();
  for (const el of document.querySelectorAll('[data-unsaid],'
    + '[data-unsaid-clip]')) {
    delete el.dataset.unsaid;
    delete el.dataset.unsaidClip;
  }
}

/** In a blank page: true where every box holds pixels that differ. */
export async function allChanged({ before, after, boxes, width }) {
  const pixels = async (png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const canvas = new OffscreenCanvas(img.width, img.height);
    const c = canvas.getContext('2d');
    c.drawImage(img, 0, 0);
    return c;
  };
  // letters blurred past reading have no edge: the ink's steepest step,
  // against its darkest point and the letters' height, is small
  const sharp = (ink, w, h) => {
    let most = 0;
    let step = 0;
    for (let i = 0; i < ink.length; i += 1) {
      most = Math.max(most, ink[i]);
      if (i % w) step = Math.max(step, Math.abs(ink[i] - ink[i - 1]));
      if (i >= w) step = Math.max(step, Math.abs(ink[i] - ink[i - w]));
    }
    return step * h >= most * 3;
  };
  const [a, b] = [await pixels(before), await pixels(after)];
  // a page with no viewport of its own is shown zoomed out on a phone
  const k = a.canvas.width / width;
  return boxes.every((box) => {
    const at = [Math.floor(box.x * k), Math.floor(box.y * k),
      Math.ceil(box.w * k), Math.ceil(box.h * k)]
      .map((n, i) => Math.max(i < 2 ? 0 : 1, n));
    const one = a.getImageData(...at).data;
    const two = b.getImageData(...at).data;
    let changed = 0;
    // the ink: what the letters' paint changes, pixel by pixel
    const ink = new Int16Array(at[2] * at[3]);
    for (let i = 0; i < one.length; i += 4) {
      const d = Math.abs(one[i] - two[i]) + Math.abs(one[i + 1] - two[i + 1])
        + Math.abs(one[i + 2] - two[i + 2]);
      ink[i / 4] = d;
      if (d > 24) changed += 1;
    }
    return changed >= Math.max(2, at[2] * at[3] * 0.02)
      && sharp(ink, at[2], at[3]);
  });
}
