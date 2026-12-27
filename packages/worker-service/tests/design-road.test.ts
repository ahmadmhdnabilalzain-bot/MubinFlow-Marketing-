// The social order's own job on the real seams, three designed posts: one
// design that always fails holds its own piece alone, and nothing plain is
// sent for it; one that fails once goes out designed.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-expect-error the tool has no types
import { socialSeams } from "../../../tools/lib/social-approved-seams.mjs";
// @ts-expect-error the tool has no types
import { standInTalk } from "../../../tools/lib/social-talk-standin.mjs";
// @ts-expect-error the tool has no types
import { standInArabic } from "../../../tools/lib/social-arabic.mjs";
// @ts-expect-error the tool has no types
import { SEAT_YES } from "../../../tools/lib/seat-yes.mjs";
// @ts-expect-error the tool has no types
import { standInPng } from "../../../tools/lib/social-pictures.mjs";
import { notWhole } from "../src/social-whole";
import { act, rig, stub } from "./social-order-kit";

const copy = { en: { headline: "Fresh bread every morning",
  kicker: "Dubai", cta: "Visit us" }, ar: { headline: "خبز طازج كل صباح",
  kicker: "دبي", cta: "زورونا" } };
const post = (view: string) => ({ kind: "post", platform: "instagram",
  day: "2026-12-28", design: { family: "poster", shape: "4:5", copy },
  picture: `Loaves on marble, ${view}`, caption: {
    en: "Fresh bread every morning.", ar: "نخبز لكم كل صباح." } });

const slide = { en: { headline: "Baked today" },
  ar: { headline: "خبز اليوم" } };

async function made(fails: (id: string, nth: number) => boolean,
  first: object = {}, oneByOne = false) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "design-road-"));
  const tries: Record<string, number> = {};
  let asked = 0;
  const draw = async ({ id, dir }: { id: string; dir: string }) => {
    const nth = tries[id] = (tries[id] ?? 0) + 1;
    if (fails(id, nth)) return { ok: false, reasons: ["no browser"] };
    fs.writeFileSync(path.join(dir, `${id}-designed.png`), "designed");
    return { ok: true, files: [`${id}-designed.png`], design: {} };
  };
  const seams = socialSeams({ talkAsk: standInTalk, arabicGate:
    standInArabic, base, platform: "instagram", draw, proof: true,
  pictures: async () => ({ bytes: standInPng(), standIn: false }),
  jobsRoot: path.join(base, "jobs"), job: () => "INT-social-o1",
  agents: { write: async (_b: unknown, days: unknown[]) => {
    const all = [{ ...post("from above"), ...first }, post("close"),
      post("by a window")];
    return days.length === 3 ? all : [all[asked++]];
  },
    repair: async (_b: unknown, p: unknown) => p,
    revise: async (_b: unknown, p: unknown) => p,
    seat: async () => SEAT_YES },
  briefOf: async () => ({ languages: ["en", "ar"], business: "K",
    sector: "bakery", offer: "bread", goals: "orders", tone: "warm" }) });
  const at = "2026-12-21T08:00:00Z";
  // one piece at a time: each is asked for by its number (makeNext)
  const month = { count: 3, firstDay: "2026-12-28",
    mix: { static: 3, carousel: 0, motion: 0, cinematic: 0 } };
  const set = oneByOne ? { ok: true, message: "", pieces: [] as unknown[] }
    : await seams.makeSet("c", "o1", 3, at);
  for (let n = 0; oneByOne && n < 3; n += 1) {
    const got = await seams.makeNext("c", "o1", n, at, [], month);
    expect(got.ok, got.message).toBe(true);
    set.pieces.push(got.piece);
  }
  expect(set.ok, set.message).toBe(true);
  return { pieces: set.pieces as never[] as { id: string; files: string[];
    standIn: boolean; form?: string }[], tries, seams };
}

describe("a design that fails", () => {
  it("always: that piece alone is held, the others are made", async () => {
    const { pieces, tries } = await made((id) => id === "p1");
    expect(pieces.map((p) => p.files)).toEqual([[], ["p2-designed.png"],
      ["p3-designed.png"]]);
    expect(notWhole(pieces[0] as never)).toContain("design asked for");
    expect(notWhole(pieces[1] as never)).toBeNull();
    expect(tries.p1).toBe(3);
  }, 60_000);

  it("once: it is tried again and goes out designed", async () => {
    const { pieces, tries } = await made((id, nth) => nth === 1);
    expect(pieces.map((p) => p.files[0])).toEqual(["p1-designed.png",
      "p2-designed.png", "p3-designed.png"]);
    expect(tries.p1).toBe(2);
  }, 60_000);

  it.each([["post", {}], ["carousel", { kind: "carousel", design: { family:
    "poster",
      shape: "4:5", copy, slides: [slide, slide] } }]])(
    "of a %s holds only that piece", async (_kind, first) => {
      const { pieces } = await made((id) => id === "p1", first);
      expect(pieces.map((p) => p.files)).toEqual([[], ["p2-designed.png"],
        ["p3-designed.png"]]);
    }, 60_000);

  it("on the one-at-a-time road holds that piece, and the next are asked",
    async () => {
      const { pieces } = await made((id) => id === "p1", {}, true);
      expect(pieces.map((p) => p.files)).toEqual([[], ["p2-designed.png"],
        ["p3-designed.png"]]);
    }, 60_000);

  it("on the order's own tick, one at a time: the others are asked for and "
    + "shown, and nothing promises the held one soon", async () => {
    const { seams } = await made((id) => id === "p1");
    const s = stub({}, { oneByOne: true, count: 3,
      perPeriod: { static: 3 } });
    // the folder of o1 is the maker's client's: it was made first for "c"
    s.ports.makeNext = async (_c, ...a) => seams.makeNext("c", ...a);
    const r = rig(s);
    for (let h = 0; h < 24 * 40; h += 6) {
      await r.tick();
      const rec = await r.state();
      for (const p of rec.pieces) {
        if (p.status === "waiting") {
          act(s, { piece: p.id, kind: "approve" });
        }
      }
      r.hours(6);
    }
    const rec = await r.state();
    expect(rec.pieces.map((p: { id: string; status: string }) =>
      [p.id, p.status])).toEqual([["p1", "held"], ["p2", "approved"],
      ["p3", "approved"]]);
    const hold = (await r.msgs()).find((m) => m.key.endsWith("p1/hold"));
    expect(hold?.en).not.toContain("shortly");
  }, 120_000);
});

