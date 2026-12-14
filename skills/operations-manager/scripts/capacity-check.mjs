#!/usr/bin/env node
// Capacity check: corrects planned load for estimating bias.
// usage: node capacity-check.mjs --available H --planned H
//          --pairs est:act,est:act,...
// The 85th percentile is the nearest rank: ceil(0.85 x n).
import { fileURLToPath } from "node:url";

const r2 = (x) => Math.round(x * 100) / 100;
const LINE = 0.8;

export function percentile(sorted, p) {
  const k = Math.ceil(p * sorted.length);
  return sorted[Math.max(0, k - 1)];
}

function view(hours, available) {
  const load = hours / available;
  const growing = load >= 1;
  return {
    hours: r2(hours),
    load: r2(load * 1000) / 1000,
    gap: r2(hours - LINE * available),
    state: growing ? "growing" : "settling",
    wait: growing ? null : r2(load / (1 - load)),
  };
}

export function analyse({ available, planned, pairs }) {
  if (!pairs.length) throw new Error("need at least one estimate/actual pair");
  const ratios = pairs.map(([e, a]) => a / e).sort((x, y) => x - y);
  const mean = r2(ratios.reduce((s, x) => s + x, 0) / ratios.length);
  const p85 = r2(percentile(ratios, 0.85));
  return {
    n: pairs.length, mean, p85,
    loads: {
      estimate: view(planned, available),
      mean: view(planned * mean, available),
      p85: view(planned * p85, available),
    },
  };
}

export function report(a) {
  const out = [`n ${a.n}  mean ratio ${a.mean}  85th percentile ${a.p85}`];
  for (const [k, v] of Object.entries(a.loads)) {
    const wait = v.state === "growing" ? "growing"
      : `wait factor ${v.wait}`;
    out.push(`${k}: ${v.hours} h, load ${r2(v.load * 100)}%, `
      + `gap to 80%: ${v.gap} h, ${wait}`);
  }
  return out.join("\n");
}

function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) o[argv[i].slice(2)] = argv[i + 1];
  const pairs = String(o.pairs || "").split(",").filter(Boolean)
    .map((p) => p.split(":").map(Number));
  return { available: +o.available, planned: +o.planned, pairs };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(report(analyse(parse(process.argv.slice(2)))));
}
