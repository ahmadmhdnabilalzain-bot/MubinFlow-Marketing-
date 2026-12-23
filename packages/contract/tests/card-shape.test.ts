import { describe, expect, it } from "vitest";
import { marketingLooksLikeCardNumber as looks } from
  "../src/marketing-product-card";

let seed = 7;
const rnd = (n: number) => {
  seed = (seed * 48271) % 2147483647;
  return seed % n;
};
const digits = (n: number) => Array.from({ length: n }, () => rnd(10))
  .join("");
const pick = <T>(l: readonly T[]) => l[rnd(l.length)] as T;

/** A number of this prefix and length that passes the check digit. */
function real(prefix: string, length: number): string {
  const body = prefix + digits(length - prefix.length - 1);
  let sum = 0;
  [...body].reverse().forEach((c, i) => {
    const d = Number(c) * (i % 2 === 0 ? 2 : 1);
    sum += d > 9 ? d - 9 : d;
  });
  return body + String((10 - (sum % 10)) % 10);
}

const CARDS: [string, number, number[]][] = [["4", 16, [4, 4, 4, 4]],
  ["55", 16, [4, 4, 4, 4]], ["2221", 16, [4, 4, 4, 4]],
  ["37", 15, [4, 6, 5]], ["36", 14, [4, 6, 4]],
  ["6011", 16, [4, 4, 4, 4]], ["353", 16, [4, 4, 4, 4]],
  ["62", 19, [4, 4, 4, 4, 3]]];

const written = (n: string, sizes: number[], sep: string) => {
  let at = 0;
  return sizes.map((k) => n.slice(at, at += k)).join(sep);
};

const phone = () => pick(["+971 5", "00971 5", "05", "9715", "+9715"])
  + `${rnd(10)} ${digits(3)} ${digits(4)}`;
const FORMS: Record<string, () => string> = {
  "two phones": () => `call ${phone()} or ${phone()}`,
  "a phone pair": () => `${phone()}, ${phone()}`,
  "a tax number": () => `TRN 100${digits(12)}`,
  "a grouped tax number": () => `TRN 100-${digits(4)}-${digits(4)}-`
    + digits(4),
  "an IBAN": () => `AE${digits(2)} ${written(digits(19),
    [3, 4, 4, 4, 4], pick(["", " "]))}`,
  "a run IBAN": () => `IBAN AE${digits(21)}`,
  "a licence": () => `licence ${pick(["", "CN-", "DED-"])}${digits(
    pick([6, 7]))}`,
};

describe("what is and is not a card number", () => {
  for (const [name, make] of Object.entries(FORMS)) {
    it(`refuses none of 2,000 of ${name}`, () => {
      const bad = Array.from({ length: 2000 }, make).filter((t) => looks(t));
      expect(bad).toEqual([]);
    });
  }
  it("misses none of 2,000 real cards however usually written", () => {
    const missed = Array.from({ length: 2000 }, () => {
      const [p, n, sizes] = pick(CARDS);
      const c = real(p, n);
      const w = pick([c, written(c, sizes, " "), written(c, sizes, "-")]);
      return pick([w, `my card ${w} ok`, `${w} 12/27 123`, `ref 12, ${w}.`]);
    }).filter((t) => !looks(t));
    expect(missed).toEqual([]);
  });
});
