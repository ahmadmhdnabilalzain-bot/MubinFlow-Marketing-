// Caption timing and end-card hold. Usage:
//   node caption-timing.mjs caption <shot_seconds> <text>
//   node caption-timing.mjs endcard <chars> [<chars2>] [--number]
//     [--price] [--film <seconds>]
// Count: every letter, space, mark and digit is one; Arabic combining
// marks are counted in the "with marks" figure only. Two guides give
// 17 and 20 characters a second: apply the stricter (17) until the
// client rules in writing. Seconds needed = counted chars / rate.
import { pathToFileURL } from "node:url";

export const RATES = [17, 20];
const MARK = /\p{Mn}/gu;

export function countChars(text) {
  const withMarks = [...text].length;
  const without = [...text.replace(MARK, "")].length;
  return { withMarks, without };
}

export function captionTiming(text, shotSeconds) {
  const { withMarks, without } = countChars(text);
  const used = withMarks; // the stricter count
  const needed = Object.fromEntries(
    RATES.map((r) => [r, used / r]),
  );
  const stricter = Math.min(...RATES);
  const need = used / stricter;
  return {
    withMarks, without, needed, stricter, shotSeconds,
    verdict: need <= shotSeconds ? "pass" : "fail",
    short: Math.max(0, need - shotSeconds),
  };
}

export function endCard(chars, other = 0, opts = {}) {
  const read = (n) => n / 17 + 2 + (opts.price ? 2 : 0);
  const single = read(chars);
  const bilingual = Math.max(read(chars), read(other));
  const number = opts.number ? Math.max(bilingual, 4) : bilingual;
  const out = { single, bilingual: Math.max(bilingual, number) };
  if (opts.film > 0) {
    out.share = out.bilingual / opts.film;
    out.singleShare = single / opts.film;
  }
  return out;
}

const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

function main(a) {
  if (a[0] === "caption") {
    const o = captionTiming(a.slice(2).join(" "), Number(a[1]));
    console.log(`chars ${o.withMarks} with marks, ${o.without} without`);
    for (const r of RATES) console.log(`at ${r}/s: ${f1(o.needed[r])} s`);
    console.log(`stricter guide ${o.stricter}/s; shot ${o.shotSeconds} s`);
    console.log(`${o.verdict}; short by ${f1(o.short)} s`);
    return;
  }
  const nums = a.slice(1).filter((x) => /^\d+$/.test(x)).map(Number);
  const i = a.indexOf("--film");
  const film = i > 0 ? Number(a[i + 1]) : 0;
  const o = endCard(nums[0], nums[1] ?? 0, {
    number: a.includes("--number"), price: a.includes("--price"), film,
  });
  console.log(`hold single-language ${f1(o.single)} s`);
  console.log(`hold bilingual ${f1(o.bilingual)} s`);
  if (o.share !== undefined) {
    console.log(`end-card share ${f1(o.share * 100)} per cent of the film`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
