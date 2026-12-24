// Code checks of colour, surface, pictures, drawn things and movement.
import {
  accent, coolHue, hsl, hues, rgba, shadows, stops,
} from './colour.mjs';

const near = (a, b, d = 8) => Math.abs(a - b) <= d;
const uniq = (a) => [...new Set(a)];

export function C31(p) {
  const used = [...p.styles.map((s) => rgba(s.bg)),
    ...p.texts.map((t) => rgba(t.color))].filter(accent);
  const found = hues(used);
  return found.length > 2 ? [`${found.length} accent hues (${found
    .map(Math.round).join(', ')})`] : [];
}

// light sampled from a picture the element shows is free
export const C32 = (p) => p.styles.filter((s) => !s.pictured)
  .flatMap((s) => shadows(s.shadow)
  .filter((w) => w.blur >= 16 && w.colour.a > 0.2 && hsl(w.colour).s > 0.6
    && coolHue(hsl(w.colour).h)).map(() => `${s.el} glows`));

export function C33(p) {
  return p.styles.filter((s) => /gradient/.test(s.image)).filter((s) => {
    const c = stops(s.image).filter((x) => accent(x) && x.a > 0.6);
    const h = hues(c, 45);
    return h.length >= 3 || (h.length >= 2 && h.some((x) => x >= 250
      && x <= 330) && h.some((x) => coolHue(x) && x < 250));
  }).map((s) => s.el);
}

const white = (c) => c && c.r > 253 && c.g > 253 && c.b > 253 && c.a > 0.9;
export function C34(p) {
  const big = p.styles.filter((s) => s.rect.w > p.vw * 0.9
    && s.rect.h >= 120 && white(rgba(s.bg))).map((s) => s.el);
  const page = white(rgba(p.bodyBg)) ? ['the page ground'] : [];
  return uniq([...page, ...big]);
}

export function C38(p) {
  const n = p.styles.filter((s) => /blur\(/.test(s.backdrop ?? '')
    && !s.alive && s.rect.w > 100 && s.rect.h > 40);
  return n.length >= 3 ? [`${n.length} frosted panes`] : [];
}

export const C39 = (p) => p.styles.filter((s) => s.ctl || s.rect.w > 100)
  .flatMap((s) => shadows(s.shadow).filter((w) => w.blur >= 14
    && near(w.x, 0, 2) && near(w.y, 0, 4) && !w.inset && w.colour.a > 0.2
    && (hsl(w.colour).s > 0.4 || hsl(w.colour).l > 0.7)).length
    ? [s.el] : []);

export function C40(p) {
  const cards = p.boxes.filter((b) => b.shadow !== 'none'
    && parseFloat(b.radius) > 0);
  if (cards.length < 5) return [];
  const all = cards.every((b) => b.shadow === cards[0].shadow
    && b.radius === cards[0].radius);
  const buttons = p.styles.filter((s) => s.ctl && s.shadow
    === cards[0].shadow);
  return all && buttons.length ? [`${cards.length} boxes and the buttons, `
    + `radius ${cards[0].radius}`] : [];
}

export const C41 = (p) => uniq(p.styles.filter((s) => shadows(s.shadow)
  .some((w) => !w.inset && w.blur >= 4 && w.colour.a >= 0.35
    && (hsl(w.colour).l < 0.2 || hsl(w.colour).s > 0.5))).map((s) => s.el));

export function C43(p) {
  const all = p.styles.filter((s) => s.rect.w > 60 && s.rect.h > 30);
  // A faint hairline is not a border round everything.
  const n = all.filter((s) => s.border > 0
    && (rgba(s.borderColor)?.a ?? 1) > 0.15);
  return n.length >= 8 && n.length > all.length * 0.3
    ? [`${n.length} bordered boxes of ${all.length}`] : [];
}

export function C50(p) {
  return p.images.filter((i) => i.shown && i.nw && !/cover|contain|none/
    .test(i.fit) && i.rect.w > 60).flatMap((i) => {
    const drawn = i.rect.w / i.rect.h;
    const made = i.nw / i.nh;
    if (Math.abs(drawn / made - 1) > 0.03) return [`${i.el} stretched`];
    return i.rect.w > i.nw * 1.3 ? [`${i.el} upscaled`] : [];
  }).concat(p.images.filter((i) => i.shown && i.nw && /cover/.test(i.fit)
    && Math.max(i.rect.w / i.nw, i.rect.h / i.nh) > 1.3)
    .map((i) => `${i.el} upscaled`));
}

export function C56(p) {
  return p.images.filter((i) => i.broken || i.missing).map((i) => i.el)
    .concat(p.styles.filter((s) => s.rect.w > 120 && s.rect.h > 120
      && /placeholder/.test(s.el)).map((s) => s.el));
}

export function C58(p) {
  return p.styles.filter((s) => {
    const round = parseFloat(s.radius) >= s.rect.w / 2 - 1
      || /50%/.test(s.radius);
    const blurred = /blur\((\d+)/.exec(s.filter)?.[1] >= 20;
    return !s.live && s.rect.w >= 150 && near(s.rect.w, s.rect.h, 40) && round
      && (blurred || /radial-gradient/.test(s.image) && !s.ctl);
  }).map((s) => s.el);
}

export function C64(p) {
  const w = p.svgs.filter((s) => s.rect.w <= 64).flatMap((s) => s.stroke);
  const set = uniq(w.map((x) => Math.round(x * 4) / 4));
  return set.length > 1 ? [`stroke weights ${set.join(', ')}`] : [];
}

const EMOJI = /(?![©®™])\p{Extended_Pictographic}/u;
export const C65 = (p) => uniq(p.texts.filter((t) => EMOJI.test(t.text)
  && !/[★⭐]{3}/u.test(t.text)).map((t) => `${t.el} "${t.text.slice(0, 20)}"`));

export const C66 = (p) => p.svgs.filter((s) => s.parentRect && s.rect.w <= 40
  && s.parentRect.w <= 96 && near(s.parentRect.w, s.parentRect.h, 12)
  && s.parentRect.w >= s.rect.w + 12 && (!/rgba\(.*, 0\)|transparent/
    .test(s.parentBg) || /gradient/.test(s.parentImage))).map((s) => s.el);

export const C71 = (p) => p.svgs.filter((s) => !s.lettering && !s.chart
  && !s.logo
  && (s.rect.w > 96 || s.rect.h > 96)).map((s) => `${s.el} ${Math.round(
  s.rect.w)} px`);

const moved = (a) => a.frames.some((f) => f.t || f.s || f.r || f.tr);
const fadeUp = (a) => !a.loop && a.frames.length >= 2
  && Number(a.frames[0].o) === 0 && a.frames.some(
    (f) => /translateY|translate3d|matrix/.test(f.t) || f.tr);

export function C72(p) {
  const n = p.animations.filter(fadeUp);
  // a short cascade, one part after another, is free
  if (n.length < 8 && new Set(n.map((a) => a.delay)).size === n.length) {
    return [];
  }
  const kinds = uniq(n.map((a) => JSON.stringify(a.frames)));
  return n.length >= 5 && kinds.length === 1 && n.length >= p.animations
    .length * 0.8 ? [`${n.length} parts fade up alike`] : [];
}

const idle = (a) => a.loop && moved(a) && a.duration <= 4000
  && (/bounce|pulse|spin|wobble|shake|float/i.test(a.name)
    || a.frames.some((f) => /rotate\(360|scale\(1\.[0-9]/.test(f.t) || f.r));
export function C73(p) {
  const found = p.animations.filter(idle);
  // one slow lead loop is free
  if (found.length === 1 && found[0].duration >= 3000) return [];
  return uniq(found.map((a) => `${a.el} ${a.name}`));
}

export function C75(p) {
  const loop = p.animations.filter((a) => a.loop && a.frames.some((f) =>
    /translateX|translate3d|translate\(-/.test(f.t) || f.tr));
  const tags = /<marquee\b/i.test(p.html) ? ['marquee'] : [];
  return [...tags, ...loop.map((a) => `${a.el} ${a.name}`)];
}

export function C77(p) {
  return (p.later ?? []).filter((x) => x.counted).map((x) => x.counted);
}

export function C78(p) {
  return (p.later ?? []).filter((x) => x.slid).map((x) => x.slid);
}

export const C80 = (p) => (p.shift > 0.1
  ? [`layout shift ${p.shift.toFixed(2)}`] : []);

export const C81 = (p) => uniq(p.styles.filter((s) => s.cursor === 'none')
  .map((s) => s.el));

export function C82(p) {
  const snap = p.styles.filter((s) => /mandatory/.test(s.snap)
    && s.rect.h > p.vh).map((s) => `${s.el} snaps`);
  const lock = p.locked ? ['the page scroll is locked'] : [];
  const held = p.wheel > 0 ? ['a wheel or touch listener holds the scroll']
    : [];
  return [...snap, ...lock, ...held];
}
