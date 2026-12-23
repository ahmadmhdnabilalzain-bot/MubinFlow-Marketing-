import { afterEach, describe, expect, it, vi } from "vitest";
import {
  detectSpikes, marketingCheckFeed, SPIKE_QUORUM, spikeBaseline,
  type SpikeComment,
} from "../../src/marketing";

afterEach(() => { vi.useRealTimers(); });

describe("round 2: a feed checked with no date", () => {
  const text = "id,title,description,link,image_link,price,availability,"
    + "brand,condition,gtin\nA1,Beans,Washed,https://shop.example/a1,"
    + "https://shop.example/a1.jpg,45.00 AED,in_stock,Rimal,new,"
    + "3234567890126";
  const run = () => {
    const r = marketingCheckFeed({ text, targets: ["google"], images: {
      "https://shop.example/a1.jpg": { width: 300, height: 300 } } });
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  it("uses today in the UAE, not no date at all", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-30T19:59:00Z"));
    expect(run().pass).toBe(true);
    vi.setSystemTime(new Date("2027-01-30T20:00:00Z"));
    expect(run().pass).toBe(false);
  });
});

const NOW = "2026-12-01T12:30:00.000Z";
const base = spikeBaseline([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const make = (n: number, people: number, text = "nice"): SpikeComment[] =>
  Array.from({ length: n }, (_, i) => ({ id: `c${i}`, platform: "instagram",
    subject: "p", at: "2026-12-01T12:20:00.000Z", text,
    author: `u${i % people}` }));
const find = (cs: SpikeComment[]) =>
  detectSpikes(cs, { now: NOW, baseline: base, causeKnown: new Set(["p"]) });

describe("round 2: a spike needs enough comments and people", () => {
  it("names the quorum", () => {
    expect(SPIKE_QUORUM).toMatchObject({ comments: 5, people: 3 });
    expect(SPIKE_QUORUM.why.length).toBeGreaterThan(20);
  });
  it("raises nothing below five comments or three people", () => {
    for (const cs of [make(4, 4), make(12, 2), make(4, 4, "boycott them")]) {
      expect(find(cs).filter((f) => f.level > 0)).toEqual([]);
    }
  });
  it("raises at five comments from three people", () => {
    expect(find(make(5, 3))[0]!.level).toBe(1);
  });
  it("lets a safety, injury, health or legal comment stand alone", () => {
    for (const t of ["the kettle is unsafe", "my son is injured",
      "allergic reaction here", "my lawyer will write", "سبب لي تسمم"]) {
      expect([t, find(make(1, 1, t))[0]?.level]).toEqual([t, 2]);
    }
  });
});

describe("round 2: either window can carry a volume signal", () => {
  const hour = (h: number, n: number, from: number): SpikeComment[] =>
    Array.from({ length: n }, (_, i) => ({ id: `c${from + i}`,
      platform: "instagram", subject: "p", text: "nice",
      at: new Date(Date.parse(NOW) - (h * 60 + 10) * 60_000).toISOString(),
      author: `u${(from + i) % 5}` }));
  it("keeps a three-hour rise when the last hour is thin", () => {
    // two in the last hour, nine from five people over three hours
    const cs = [...hour(2, 4, 0), ...hour(1, 3, 4), ...hour(0, 2, 7)];
    expect(find(cs)[0]!.signals).toEqual(["volume"]);
    expect(find(cs)[0]!.level).toBe(1);
  });
});
