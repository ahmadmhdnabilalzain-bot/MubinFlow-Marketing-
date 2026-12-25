// Code checks of the first screen, layout and components. Each takes the
// page facts (probe.mjs) and returns the places that break the line.

const first = (p) => p.texts.filter((t) => t.rect.y < p.vh);
const near = (a, b, d = 24) => Math.abs(a - b) <= d;
const centred = (t, p) => t.align === 'center' || near(t.rect.x
  + t.rect.w / 2, p.vw / 2, p.vw * 0.03) && t.rect.w < p.vw * 0.8
  && t.align !== 'start' && t.align !== 'left' && t.align !== 'right';
const h1 = (p) => p.headings.find((h) => h.tag === 'H1');
const actions = (p) => p.styles.filter((s) => s.ctl && s.rect.y < p.vh
  && s.rect.h >= 30 && s.rect.w >= 70 && (s.border > 0
    || !/rgba\(.*, 0\)|transparent/.test(s.bg) || s.image !== 'none'));

export function C2(p) {
  const head = h1(p);
  if (!head || p.vw < 900) return [];
  const mid = (r) => near(r.x + r.w / 2, p.vw / 2, p.vw * 0.05);
  const below = first(p).filter((t) => t.rect.y > head.rect.y
    + head.rect.h && t.size < head.size && t.tag !== 'A'
    && t.tag !== 'BUTTON');
  const two = actions(p).filter((a) => a.rect.y > head.rect.y);
  return mid(head.rect) && below.some((t) => mid(t.rect)) && two.length === 2
    && two.every((a) => a.rect.x > p.vw * 0.2 && a.rect.x < p.vw * 0.75)
    ? [`h1 "${head.text.slice(0, 40)}"`] : [];
}

export function C4(p) {
  const head = h1(p);
  if (!head) return [];
  return p.styles.filter((s) => s.rect.y < head.rect.y && s.rect.y
    > head.rect.y - 90 && s.rect.h < 40 && s.rect.w < 320
    && parseFloat(s.radius) >= s.rect.h / 2 - 1 && (s.border > 0
      || !/rgba\(.*, 0\)|transparent/.test(s.bg) || s.image !== 'none'))
    .filter((s) => p.texts.some((t) => t.rect.x >= s.rect.x - 4
      && t.rect.y >= s.rect.y - 4 && t.rect.y + t.rect.h
      <= s.rect.y + s.rect.h + 4)).filter((s) => !s.ctl).map((s) => s.el);
}

const NUM = /^[+\-~]?[\d,.]+ ?(%|\+|x|k|m|bn|yrs?|years?)?$/i;
export function C5(p) {
  const n = first(p).filter((t) => NUM.test(t.text) && t.size >= 20);
  const row = n.filter((t) => n.filter((u) => near(t.rect.y, u.rect.y, 12))
    .length >= 3);
  return row.length ? [row.slice(0, 3).map((t) => t.text).join(', ')] : [];
}

export function C6(p) {
  const word = first(p).find((t) => t.size > 16
    && /^\s*(scroll( down| to \w+)?|↓)\s*$/i.test(t.text));
  const mouse = p.styles.find((s) => s.rect.y < p.vh && s.rect.y
    > p.vh * 0.6 && s.rect.w >= 14 && s.rect.w <= 36 && s.rect.h >= 28
    && s.rect.h <= 60 && s.border > 0 && parseFloat(s.radius) >= 10);
  return [word && `"${word.text}"`, mouse && mouse.el].filter(Boolean);
}

export function C8(p) {
  const blocks = p.texts.filter((t) => t.full.length > 12);
  if (p.vw < 900 || blocks.length < 6) return [];
  const n = blocks.filter((t) => centred(t, p)).length;
  return n / blocks.length > 0.8 ? [`${n} of ${blocks.length} text blocks`]
    : [];
}

export function C9(p) {
  const s = p.sections;
  if (s.length < 4) return [];
  const same = (k, d) => s.every((x) => near(k(x), k(s[0]), d));
  return same((x) => x.rect.h, 40) && same((x) => x.padTop, 2)
    && same((x) => x.padBottom, 2)
    ? [`${s.length} sections, all ${Math.round(s[0].rect.h)} px high`] : [];
}

/** Cards of one size in one row. */
const sameRow = (kids) => kids.filter((a) => kids.filter((b) => near(a.y,
  b.y, 6) && near(a.w, b.w, 6) && near(a.h, b.h, 12)).length >= 3);

export function C10(p) {
  if (p.vw < 900) return [];
  return p.rows.filter((r) => !r.priced && !/^ol/.test(r.el)
    && r.boxed >= 3
    && sameRow(r.kids).length >= 3)
    .map((r) => r.el);
}

export const C13 = (p) => p.boxes.filter((b) => b.depth >= 2)
  .map((b) => b.el);

export function C18(p) {
  return p.rows.filter((r) => {
    if (r.kids.length < 4 || r.boxed < r.kids.length - 1) return false;
    const rows = [];
    for (const k of r.kids) {
      const row = rows.find((x) => near(x[0].y, k.y, 6));
      if (row) row.push(k);
      else rows.push([k]);
    }
    return rows.length >= 2 && rows.at(-1).length === 1
      && rows[0].length >= 2;
  }).map((r) => r.el);
}

export function C19(p) {
  return p.styles.filter((s) => s.rect.w > p.vw * 0.4 && !s.ctl
    && [s.borderBottom].some((w) => w >= 2)
    && !/rgba\([^)]*, 0(\.[0-3]\d*)?\)/.test(s.borderColor))
    .concat(p.styles.filter((s) => s.tag === 'HR' && s.rect.h >= 2))
    .map((s) => s.el);
}

export function C84(p) {
  const pills = p.styles.filter((s) => s.rect.h <= 40 && s.rect.h >= 18
    && s.rect.w < 240 && parseFloat(s.radius) >= s.rect.h / 2 - 1
    && !s.ctl && !s.choice
    && (s.border > 0 || !/rgba\(.*, 0\)|transparent/.test(s.bg)));
  return pills.length >= 6 ? [`${pills.length} pills`] : [];
}

export const C85 = (p) => p.texts.filter((t) => /[★⭐]{3,}|✩{2,}/u
  .test(t.text)).map((t) => t.el);

export function C87(p) {
  const grey = p.images.filter((i) => Number(i.grey) >= 0.5 && i.rect.h < 80);
  const row = grey.filter((a) => grey.filter((b) => near(a.rect.y, b.rect.y,
    12)).length >= 4);
  return row.length ? [`${row.length} grey logos`] : [];
}

export function C88(p) {
  return p.styles.filter((s) => /fixed|sticky/.test(s.position)
    && s.rect.w > p.vw * 0.5 && s.rect.h > p.vh * 0.14
    && s.rect.h < p.vh * 0.9).map((s) => s.el);
}

export function C89(p) {
  return p.styles.filter((s) => s.position === 'fixed' && s.rect.w <= 80
    && s.rect.h <= 80 && s.rect.w >= 36 && s.rect.x + s.rect.w > p.vw * 0.8
    && s.rect.y > p.vh * 0.7 && parseFloat(s.radius) >= s.rect.w / 2 - 1)
    .map((s) => s.el);
}

export const C90 = (p) => p.fields.filter((f) => f.appearance !== 'none'
  && (/inset/.test(f.border) || f.radius === '0px'
    && !/inter|plex|serif|sans/i.test(f.font))).map((f) => f.el);

export function C96(p) {
  if (p.vw > 500) return [];
  const a = actions(p).concat(p.styles.filter((s) => s.ctl && s.rect.y
    >= p.vh && s.rect.h >= 30 && s.rect.w > p.vw * 0.5));
  const col = a.filter((x) => x.rect.w > p.vw * 0.4)
    .sort((x, y) => x.rect.y - y.rect.y);
  let run = 1;
  for (let i = 1; i < col.length; i += 1) {
    run = col[i].rect.y - (col[i - 1].rect.y + col[i - 1].rect.h) < 28
      ? run + 1 : 1;
    if (run >= 5) return [`${run} stacked from ${col[i - run + 1].el}`];
  }
  return [];
}
