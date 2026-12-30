// SOC-21 (LEDGER 4ul): every piece, post or reel, is also shared as a
// story made from the same piece; the count follows the package.
import { alarmStore } from "./social-alarm-store";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { socialOrderJobs } from "../src/social-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";
import type { JobPorts } from "../src/types";
import type { ClientAct, SocialOrderPorts, SocialPiece }
  from "../src/social-order-types";

const T0 = Date.parse("2026-12-21T08:00:00Z");
const HOUR = 3_600_000;
const make = (id: string, kind: SocialPiece["kind"]): SocialPiece => ({
  id, kind, platform: "instagram", day: "2026-12-23",
  caption: { en: `Fresh ${id}`, ar: `طازج ${id}` }, files: [`${id}.mp4`],
  // a reel is a motion film as the studio records one
  ...(kind === "reel" ? { film: { file: `${id}.mp4`, uses: {} } } : {}),
  // a carousel records the frames drawn and has a file for each
  ...(kind === "carousel" ? { design: { slides: 2 },
    files: [`${id}.png`, `${id}-2.png`] } : {}),
  standIn: false });

type Row = { id: string; kind: string; status: string;
  caption: { en: string }; files: string[] };
type Out = { pieces: Row[]; stories?: Row[] };

function rig(count: number, kinds: SocialPiece["kind"][]) {
  let t = T0;
  const acts: ClientAct[] = [];
  const asked: number[] = [];
  const delivered: SocialPiece[][] = [];
  const ports: SocialOrderPorts = {
    orders: async () => ["o1"],
    facts: async () => ({ briefConfirmed: true, paid: true,
      regulated: false, count, business: "Demo Bakery",
      // the order bought the mix these pieces are (5dj)
      perPeriod: Array.from({ length: count }, (_x, i) =>
        kinds[i % kinds.length] === "reel" ? "motion" : "static")
        .reduce((m, f) => ({ ...m, [f]: (m[f] ?? 0) + 1 }),
          {} as Record<string, number>) }),
    makeSet: async (_c, _o, n) => { asked.push(n);
      return { ok: true, pieces: Array.from({ length: n }, (_x, i) =>
        make(`p${i + 1}`, kinds[i % kinds.length]!)) }; },
    senior: async () => ({ ok: true }),
    repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p, q) => ({ ...p,
      caption: { ...p.caption, en: `${p.caption.en} ${q}` } }),
    acts: async () => acts.splice(0), settle: async () => {},
    deliver: async (_c, _o, ps) => { delivered.push([...ps]);
      return { ok: true, ref: "zips/x.zip", sha256: "a".repeat(64) }; } };
  const rec = sending(memoryRecords());
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { socialOrders: ports } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: alarmStore({
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) }) } } } as never;
  const row = JOBS.find((j) => j.id === "social-order")!;
  return { asked, delivered, acts,
    tick: () => socialOrderJobs(e, row, "c1",
      new Date(t).toISOString(), "Asia/Dubai"),
    hours: (h: number) => { t += h * HOUR; },
    state: async () => (await rec.get<Out>("social-order", "c1/o1"))! };
}

describe("SOC-21: a story beside every piece", () => {
  it("a first set of N pieces holds N stories", async () => {
    const r = rig(4, ["post", "reel"]);
    await r.tick();
    const { pieces, stories } = await r.state();
    expect(r.asked).toEqual([4]);
    expect(pieces).toHaveLength(4);
    expect(stories).toHaveLength(4);
    expect(stories!.every((s) => s.kind === "story")).toBe(true);
  });

  it("a reel's story and a post's story come from the same piece",
    async () => {
      const r = rig(2, ["post", "reel"]);
      await r.tick();
      const { pieces, stories } = await r.state();
      for (const id of ["p1", "p2"]) {
        const piece = pieces.find((p) => p.id === id)!;
        const story = stories!.find((p) => p.id === `${id}-story`)!;
        expect(story.caption).toEqual(piece.caption);
        expect(story.files).toEqual(piece.files);
      }
      expect(pieces.map((p) => p.kind)).toEqual(["post", "reel"]);
    });

  it("the count follows the package: 7 pieces, 7 stories", async () => {
    const r = rig(7, ["post", "carousel", "reel"]);
    await r.tick();
    const { pieces, stories } = await r.state();
    expect([pieces.length, stories!.length]).toEqual([7, 7]);
  });

  it("a piece the maker already made as a story gets no second one",
    async () => {
      const r = rig(2, ["story"]);
      await r.tick();
      const { pieces, stories } = await r.state();
      expect([pieces.length, stories ?? []]).toEqual([2, []]);
    });

  it("the story is delivered with its piece, after approval",
    async () => {
      const r = rig(1, ["post"]);
      await r.tick();
      expect(r.delivered).toHaveLength(0);
      r.hours(25);
      await r.tick(); // the reminder
      r.hours(24);
      await r.tick();
      expect(r.delivered[0]!.map((p) => p.id)).toEqual(["p1", "p1-story"]);
    });

  it("a revised piece's story takes the revised words", async () => {
    const r = rig(1, ["post"]);
    await r.tick();
    r.acts.push({ id: "a1", piece: "p1", at: "x", kind: "comment",
      text: "shorter" });
    r.hours(1);
    await r.tick();
    const { pieces, stories } = await r.state();
    expect(pieces[0]!.caption.en).toBe("Fresh p1 shorter");
    expect(stories![0]!.caption.en).toBe("Fresh p1 shorter");
    expect(stories).toHaveLength(1);
  });
});
