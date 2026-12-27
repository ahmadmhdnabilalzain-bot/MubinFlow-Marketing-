// The social order's real seams for three designed posts, with a
// designer the test can fail: shared by the design-road tests.
import { expect } from "vitest";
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

export const copy = { en: { headline: "Fresh bread every morning",
  kicker: "Dubai", cta: "Visit us" }, ar: { headline: "خبز طازج كل صباح",
  kicker: "دبي", cta: "زورونا" } };
const post = (view: string) => ({ kind: "post", platform: "instagram",
  day: "2026-12-28", design: { family: "poster", shape: "4:5", copy },
  picture: `Loaves on marble, ${view}`, caption: {
    en: "Fresh bread every morning.", ar: "نخبز لكم كل صباح." } });

export const slide = { en: { headline: "Baked today" },
  ar: { headline: "خبز اليوم" } };

export async function made(fails: (id: string, nth: number) => boolean,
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
