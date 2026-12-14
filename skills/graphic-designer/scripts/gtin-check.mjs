// GTIN check digit (EAN-8, UPC-A, EAN-13, GTIN-14). Weights 3 and 1
// from the right of the data digits; the check digit is what makes
// the weighted sum a multiple of ten.
// Usage: node gtin-check.mjs <digits>. Exit 0 valid, 1 fails, 2 bad.
// A failing number is HELD: never print a corrected one in the art.
import { pathToFileURL } from "node:url";

const LENGTHS = [8, 12, 13, 14];

export function checkDigit(body) {
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    const fromRight = body.length - 1 - i;
    sum += Number(body[i]) * (fromRight % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export function check(raw) {
  const s = String(raw).replace(/[\s-]/g, "");
  if (!/^\d+$/.test(s) || !LENGTHS.includes(s.length)) {
    return { ok: false, reason: "not 8, 12, 13 or 14 digits", number: s };
  }
  const expected = checkDigit(s.slice(0, -1));
  const given = Number(s.at(-1));
  return { ok: expected === given, given, expected, number: s };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const r = check(process.argv[2] ?? "");
  if (r.reason) {
    console.error(`BAD INPUT: ${r.reason}`);
    process.exit(2);
  }
  if (r.ok) console.log(`OK ${r.number}: check digit ${r.given}`);
  else {
    console.log(`NUMBER HELD ${r.number}: check digit ${r.given} fails`);
    console.log("do not print a corrected number; ask the client");
  }
  process.exit(r.ok ? 0 : 1);
}
