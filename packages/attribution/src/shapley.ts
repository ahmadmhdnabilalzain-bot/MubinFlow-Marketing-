import { scaleTo, valueOf, type Credit, type Journey } from "./types";

export const MAX_SHAPLEY_CHANNELS = 14;

/**
 * Coalition value: conversion value of journeys that touched only
 * channels inside the coalition (bit mask).
 */
function coalitionValues(js: Journey[], ch: string[]): Float64Array {
  const bit = new Map(ch.map((c, i) => [c, 1 << i]));
  const v = new Float64Array(1 << ch.length);
  for (const j of js) {
    if (!j.converted) continue;
    const mask = j.path.reduce((m, c) => m | bit.get(c)!, 0);
    for (let s = 0; s < v.length; s++) {
      if ((s & mask) === mask) v[s]! += valueOf(j);
    }
  }
  return v;
}

export function shapley(js: Journey[]): Credit {
  const ch = [...new Set(js.flatMap((j) => j.path))].sort();
  const n = ch.length;
  if (n > MAX_SHAPLEY_CHANNELS) {
    throw new Error(`Shapley needs ${MAX_SHAPLEY_CHANNELS} channels or fewer`);
  }
  const v = coalitionValues(js, ch);
  const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
  const out: Credit = {};
  ch.forEach((name, i) => {
    let sum = 0;
    for (let s = 0; s < v.length; s++) {
      if (s & (1 << i)) continue;
      const k = popcount(s);
      const w = (fact(k) * fact(n - k - 1)) / fact(n);
      sum += w * (v[s | (1 << i)]! - v[s]!);
    }
    out[name] = sum;
  });
  const total = js.reduce((a, j) => a + (j.converted ? valueOf(j) : 0), 0);
  return scaleTo(out, total);
}

function popcount(x: number): number {
  let c = 0;
  for (; x; x &= x - 1) c++;
  return c;
}
