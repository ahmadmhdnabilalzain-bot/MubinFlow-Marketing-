import { scaleTo, valueOf, type Credit, type Journey } from "./types";

/** The most channels the coalition sum is run over. */
export const MAX_SHAPLEY_CHANNELS = 14;

export const SHAPLEY_SUMMED = "Shapley value, summed over every "
  + "coalition of channels";
export const SHAPLEY_SPLIT = `Above ${MAX_SHAPLEY_CHANNELS} channels: `
  + "an equal split of each sale among the channels it touched (the same "
  + "figure as the coalition sum, without running it)";

/** A coalition is worth the sales wholly inside it, so each sale is its
 * own game, shared equally by the channels it touched. */
function equalSplit(js: Journey[]): Credit {
  const out: Credit = {};
  for (const c of js.flatMap((j) => j.path)) out[c] ??= 0;
  for (const j of js) {
    if (!j.converted) continue;
    const touched = new Set(j.path);
    for (const c of touched) out[c]! += valueOf(j) / touched.size;
  }
  return out;
}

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
  if (n > MAX_SHAPLEY_CHANNELS) return equalSplit(js);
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
