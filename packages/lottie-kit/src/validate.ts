// A structural check of a Lottie file against the format's rules: what
// the player needs to be present, in range and in order. Returns the
// problems in words; an empty list means the file is well formed.
type J = Record<string, unknown>;

const SHAPES = new Set(["gr", "sh", "rc", "el", "fl", "st", "tm", "tr"]);
const isObj = (v: unknown): v is J =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

type Out = string[];

function bezier(b: unknown, at: string, out: Out): void {
  if (!isObj(b) || !Array.isArray(b.v) || !Array.isArray(b.i)
    || !Array.isArray(b.o) || typeof b.c !== "boolean") {
    out.push(`${at}: a path needs c, v, i and o`); return;
  }
  if (b.v.length !== b.i.length || b.v.length !== b.o.length) {
    out.push(`${at}: path vertices and tangents differ in count`);
  }
}

function key(k: unknown, n: number, last: boolean, at: string,
  out: Out): number {
  if (!isObj(k) || !isNum(k.t)) {
    out.push(`${at}: key ${n} has no frame`); return -Infinity;
  }
  if (!Array.isArray(k.s)) out.push(`${at}: key ${n} has no value (s)`);
  else if (k.s.length && isObj(k.s[0])) bezier(k.s[0], `${at} key ${n}`, out);
  if (!last && k.h !== 1 && !(isObj(k.o) && isObj(k.i))) {
    out.push(`${at}: key ${n} has no easing (o, i) and is not held`);
  }
  return k.t;
}

function prop(p: unknown, at: string, out: Out): void {
  if (!isObj(p) || (p.a !== 0 && p.a !== 1) || p.k === undefined) {
    out.push(`${at}: a property needs a (0 or 1) and k`); return;
  }
  if (p.a === 0) { if (isObj(p.k)) bezier(p.k, at, out); return; }
  const ks = p.k;
  if (!Array.isArray(ks) || ks.length < 2) {
    out.push(`${at}: an animated property needs at least two keys`); return;
  }
  let prev = -Infinity;
  ks.forEach((k, n) => {
    const t = key(k, n, n === ks.length - 1, at, out);
    if (t <= prev) out.push(`${at}: key ${n} is not after the one before`);
    prev = t;
  });
}

const NEEDS: Record<string, string[]> = {
  tr: ["p", "a", "s", "r", "o"], rc: ["s", "p", "r"], el: ["s", "p"],
  fl: ["c", "o"], st: ["c", "o", "w"], tm: ["s", "e", "o"], sh: ["ks"],
};

function item(s: unknown, at: string, out: Out): void {
  if (!isObj(s) || typeof s.ty !== "string" || !SHAPES.has(s.ty)) {
    out.push(`${at}: unknown shape type ${String((s as J)?.ty)}`); return;
  }
  for (const f of NEEDS[s.ty] ?? []) {
    if (s[f] === undefined) out.push(`${at}: ${s.ty} has no ${f}`);
    else prop(s[f], `${at}.${f}`, out);
  }
  if (s.ty === "gr") {
    if (!Array.isArray(s.it)) out.push(`${at}: group has no items (it)`);
    else s.it.forEach((c, n) => item(c, `${at}.it[${n}]`, out));
  }
}

function layer(l: unknown, n: number, ids: Set<number>, out: Out): void {
  const at = `layer ${n}`;
  if (!isObj(l) || l.ty !== 4) {
    out.push(`${at}: only shape layers (ty 4) are written`); return;
  }
  if (!isNum(l.ind) || ids.has(l.ind)) out.push(`${at}: ind missing or reused`);
  else ids.add(l.ind);
  if (!isNum(l.ip) || !isNum(l.op) || l.ip >= l.op) {
    out.push(`${at}: ip must be below op`);
  }
  if (!isObj(l.ks)) out.push(`${at}: no transform (ks)`);
  else for (const f of NEEDS.tr!) prop(l.ks[f], `${at}.ks.${f}`, out);
  if (!Array.isArray(l.shapes)) out.push(`${at}: no shapes`);
  else l.shapes.forEach((s, k) => item(s, `${at}.shapes[${k}]`, out));
}

export function validate(file: unknown): string[] {
  const out: Out = [];
  if (!isObj(file)) return ["The file is not a JSON object"];
  for (const f of ["fr", "ip", "op", "w", "h"]) {
    if (!isNum(file[f])) out.push(`top level: ${f} is missing or not a number`);
  }
  if (isNum(file.fr) && file.fr <= 0) out.push("top level: fr must be above 0");
  if (isNum(file.ip) && isNum(file.op) && file.ip >= file.op) {
    out.push("top level: ip must be below op");
  }
  if (isNum(file.w) && isNum(file.h) && (file.w <= 0 || file.h <= 0)) {
    out.push("top level: w and h must be above 0");
  }
  if (typeof file.v !== "string") out.push("top level: v (version) missing");
  if (!Array.isArray(file.layers) || !file.layers.length) {
    out.push("top level: layers missing or empty"); return out;
  }
  const ids = new Set<number>();
  file.layers.forEach((l, n) => layer(l, n, ids, out));
  return out;
}
