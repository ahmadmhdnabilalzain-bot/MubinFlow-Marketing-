// The settings form keeps what it cannot show and never gives two
// products one id.
import { describe, expect, it } from "vitest";
import { rowsFor, settingsOf } from "../src/app/client/commerce/read-form";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.append(k, v);
  return f;
};
const row = (i: number, id: string, en: string) => ({ [`id${i}`]: id,
  [`en${i}`]: en, [`ar${i}`]: en, [`price${i}`]: "10", [`stock${i}`]: "1" });
const ids = (f: FormData) => settingsOf(f).shop!.products.map((p) => p.id);
const had = { booking: { service: { en: "a", ar: "a" }, closed: [],
  durationMin: 30, bufferMin: 15, open: { "1": [
    { from: "08:00", to: "09:00" }, { from: "10:00", to: "11:00" },
    { from: "12:00", to: "13:00" }] } } };

describe("product ids from the form", () => {
  it("are never reused when rows close up", () => {
    const first = ids(form({ ...row(0, "", "A"), ...row(1, "", "B") }));
    const after = ids(form({ ...row(0, first[1]!, "B"),
      ...row(1, "", "C") }));
    expect(new Set(after).size).toBe(2);
    expect(after[1]).not.toBe(first[0]);
    expect(after[1]).not.toBe(first[1]);
  });
});

describe("what a save keeps", () => {
  it("has a row for every product and three spare", () => {
    expect(rowsFor(0)).toBe(3);
    expect(rowsFor(40)).toBe(43);
    expect(rowsFor(100)).toBe(100);
    const many = Object.assign({}, ...Array.from({ length: 40 },
      (_, i) => row(i, `p-${i}`, `P${i}`)));
    expect(ids(form(many))).toHaveLength(40);
  });

  it("keeps the gap, both windows and a third one", () => {
    const b = settingsOf(form({ serviceEn: "a", serviceAr: "a",
      minutes: "30", from1: "08:00", to1: "09:00", from1b: "10:00",
      to1b: "11:00" }), had).booking!;
    expect(b.bufferMin).toBe(15);
    expect(b.open["1"]).toEqual(had.booking.open["1"]);
  });
});
