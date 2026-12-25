import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { planPackage, type Beat, type PieceSpec, type WriteRequest,
  type Writer } from "@payroll/marketing-package-plan";
import { confirmPublished, fingerprint, liveConnector, memoryLog,
  periodSlots, postPeriod, postPiece, recordedConnector,
  type Approval, type Network, type Piece, type Recorded, type Seams,
  type Slot } from "../src";

const PERIOD = "2027-01-01-31d";
const NOW = new Date("2026-12-20T08:00:00Z");
const beat = (t: number, voice = "A cot for every night"): Beat =>
  ({ t, picture: "cot in a sunlit room", voice, text: "Cot" });
const writer: Writer = { async write(r: WriteRequest) {
  const hook = `Stop: ${r.topic}`;
  const cover = "Safe cots, Dubai";
  if (r.kind === "picture") return { hook, cover, beats: [beat(0, "")] };
  if (r.kind === "carousel" || r.kind === "story") {
    return { hook, cover, beats: Array.from({ length: r.slides! },
      (_, i) => beat(i, "")) };
  }
  return { hook, cover, beats: [beat(0, "Sleep safe"), beat(2), beat(10),
    beat(16)] };
} };
const bytes = (s: string) => new TextEncoder().encode(s);

function pieceOf(spec: PieceSpec, network: Network): Piece {
  const film = spec.kind === "reel" || spec.kind === "motion";
  return { client: "nook", period: PERIOD, network, spec,
    file: bytes(`file:${spec.id}`), brandTags: ["NurseryNook"],
    cover: film ? bytes(`cover:${spec.id}`) : null };
}
const approve = (p: Piece): Approval => ({ client: p.client,
  period: p.period, pieceId: p.spec.id, fingerprint: fingerprint(p.file),
  ...(p.cover ? { coverFingerprint: fingerprint(p.cover) } : {}),
  by: "owner@nook", at: "2026-12-19T10:00:00Z" });

function rig(over: Partial<Seams> = {}) {
  const c: Record<Network, Recorded> = { instagram:
    recordedConnector("instagram"), tiktok: recordedConnector("tiktok"),
  youtube: recordedConnector("youtube") };
  const log = memoryLog();
  const seams: Seams = { periodPaid: async () => true,
    authorised: async (_c, u) => u === "owner@nook",
    connector: (n) => c[n], log, now: () => NOW, ...over };
  return { c, log, seams };
}
const slot: Slot = { id: "s1", date: "2027-01-05", time: "19:30" };
const one = async () => {
  const [spec] = await planPackage("three-a-week", writer, {}, ["x"],
      ["en"]);
  return pieceOf(spec!, "instagram");
};

describe("one piece", () => {
  it("schedules at the Gulf time and records the log", async () => {
    const p = await one();
    const { c, seams, log } = rig();
    const r = await postPiece(p, approve(p), slot, seams);
    expect(r.ok).toBe(true);
    const sent = c.instagram.sent[0]!;
    expect(sent.publishAt).toBe("2027-01-05T15:30:00.000Z");
    expect(sent.gulf).toBe("2027-01-05 19:30");
    expect(sent.caption).toContain("#NurseryNook");
    expect(sent.altText).toContain("cot in a sunlit room");
    expect(log.rows.get("nook:" + p.spec.id)?.state).toBe("scheduled");
  });

  it("records the address once the network says it is public",
    async () => {
      const p = await one();
      const { c, seams, log } = rig();
      const r = await postPiece(p, approve(p), slot, seams);
      if (!r.ok) throw new Error(r.reason);
      expect((await confirmPublished(r.entry, seams)).address).toBeNull();
      c.instagram.publish(r.entry.scheduledId, "2027-01-05T15:31:00Z");
      const done = await confirmPublished(r.entry, seams);
      expect(done.state).toBe("published");
      expect(done.address).toMatch(/^https:\/\/www\.instagram\.com\//);
      expect(done.published).toBe("2027-01-05 19:31");
      expect(log.rows.get("nook:" + p.spec.id)?.address).toBe(done.address);
    });

  it("refuses an unpaid period", async () => {
    const p = await one();
    const { c, seams } = rig({ periodPaid: async () => false });
    const r = await postPiece(p, approve(p), slot, seams);
    expect(r).toMatchObject({ ok: false, code: "unpaid" });
    expect(c.instagram.sent).toHaveLength(0);
  });

  it("refuses a user who is not the authorised one", async () => {
    const p = await one();
    const a = { ...approve(p), by: "stranger@x" };
    const r = await postPiece(p, a, slot, rig().seams);
    expect(r).toMatchObject({ ok: false, code: "not-authorised" });
  });

  it("refuses a piece with no approval", async () => {
    const r = await postPiece(await one(), undefined, slot, rig().seams);
    expect(r).toMatchObject({ ok: false, code: "not-approved" });
  });

  it("refuses a file changed after approval", async () => {
    const p = await one();
    const a = approve(p);
    const changed = { ...p, file: bytes("file:edited") };
    const { c, seams } = rig();
    const r = await postPiece(changed, a, slot, seams);
    expect(r).toMatchObject({ ok: false, code: "file-changed" });
    expect(c.instagram.sent).toHaveLength(0);
  });

  it("refuses a missing cover on a film", async () => {
    const specs = await planPackage("three-a-week", writer, {}, ["x"],
      ["en"]);
    const reel = pieceOf(specs.find((s) => s.kind === "reel")!, "tiktok");
    const bare = { ...reel, cover: null };
    const r = await postPiece(bare, approve(reel), slot, rig().seams);
    expect(r).toMatchObject({ ok: false, code: "no-cover" });
  });

  it("refuses a caption over the network's limit", async () => {
    const p = await one();
    const long = { ...p, spec: { ...p.spec, hook: "x".repeat(2300) } };
    const r = await postPiece(long, approve(long), slot, rig().seams);
    expect(r).toMatchObject({ ok: false, code: "caption-too-long" });
    if (!r.ok) expect(r.reason).toContain("instagram.caption");
  });

  it("refuses a slot in the past", async () => {
    const p = await one();
    const old = { ...slot, date: "2026-12-19" };
    const r = await postPiece(p, approve(p), old, rig().seams);
    expect(r).toMatchObject({ ok: false, code: "slot-past" });
  });

  it("will not schedule the same piece twice", async () => {
    const p = await one();
    const { c, seams } = rig();
    await postPiece(p, approve(p), slot, seams);
    const again = await postPiece(p, approve(p), slot, seams);
    expect(again).toMatchObject({ ok: false, code: "already-scheduled" });
    expect(c.instagram.sent).toHaveLength(1);
  });

  it("keeps YouTube for films", async () => {
    const specs = await planPackage("three-a-week", writer, {}, ["x"],
      ["en"]);
    const pic = specs.find((s) => s.kind === "picture")!;
    const p = pieceOf(pic, "youtube");
    const r = await postPiece(p, approve(p), slot, rig().seams);
    expect(r).toMatchObject({ ok: false, code: "wrong-network" });
  });

  it("keeps the live adapter off", async () => {
    const p = await one();
    const { seams } = rig({ connector: (n) => liveConnector(n) });
    const r = await postPiece(p, approve(p), slot, seams);
    expect(r).toMatchObject({ ok: false, code: "connector" });
  });
});

describe("a period of 12 posts from a package plan", () => {
  it("schedules all twelve, each on its own day", async () => {
    const specs = await planPackage("three-a-week", writer, {}, ["x"],
      ["en"]);
    expect(specs).toHaveLength(12);
    const nets: Network[] = ["instagram", "tiktok", "youtube"];
    let f = 0;
    const pieces = specs.map((s) => pieceOf(s, s.kind === "reel"
      || s.kind === "motion" ? nets[f++ % 3]! : "instagram"));
    const approvals = new Map(pieces.map((p) => [p.spec.id, approve(p)]));
    const slots = periodSlots(PERIOD, 12);
    const { c, seams, log } = rig();
    const out = await postPeriod(pieces, approvals, slots, seams);
    expect(out.filter((r) => r.ok)).toHaveLength(12);
    expect(new Set(slots.map((s) => s.date)).size).toBe(12);
    expect(log.rows.size).toBe(12);
    const total = Object.values(c).reduce((n, x) => n + x.sent.length, 0);
    expect(total).toBe(12);
    for (const s of slots) {
      expect(s.date >= "2027-01-01" && s.date <= "2027-01-31").toBe(true);
    }
  });

  it("one refusal leaves the other eleven scheduled", async () => {
    const specs = await planPackage("three-a-week", writer, {}, ["x"],
      ["en"]);
    const pieces = specs.map((s) => pieceOf(s, "instagram"));
    const approvals = new Map(pieces.map((p) => [p.spec.id, approve(p)]));
    pieces[3] = { ...pieces[3]!, file: bytes("tampered") };
    const out = await postPeriod(pieces, approvals, periodSlots(PERIOD, 12),
      rig().seams);
    expect(out.filter((r) => r.ok)).toHaveLength(11);
    expect(out[3]).toMatchObject({ ok: false, code: "file-changed" });
  });
});

// LEDGER 4gq: scheduling asks for posting rights only: it posts and
// reads back its own post, and nothing else (no comment replies, no ad
// spend, no account settings).
describe("posting-only scope", () => {
  const METHODS = ["network", "schedule", "status"];
  const OTHER = new RegExp("comment|reply|replies|\\bdm\\b|\\bads?\\b|"
    + "budget|boost|bid|spend|campaign|setting|password|token", "i");

  it("a connector can schedule and read a post, nothing more", () => {
    expect(Object.keys(liveConnector("instagram")).sort()).toEqual(METHODS);
    const rec = Object.keys(recordedConnector("tiktok")).sort();
    expect(rec).toEqual([...METHODS, "publish", "sent"].sort());
  });

  it("a request carries a post and no ad or account field", () => {
    const keys = ["key", "network", "kind", "fingerprint",
      "coverFingerprint", "caption", "title", "hashtags", "altText",
      "publishAt", "gulf"];
    for (const k of keys) expect(k).not.toMatch(OTHER);
  });

  it("the source names no comment, ad-spend or account-setting call",
    () => {
      const dir = new URL("../src/", import.meta.url);
      const code = readdirSync(dir).map((f) => readFileSync(
        new URL(f, dir), "utf8").replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm,
        "")).join("\n");
      expect(code.match(OTHER)).toBeNull();
    });
});

describe("a story (4nm)", () => {
  const story = async () => {
    const specs = await planPackage("three-a-week", writer, {}, ["x"],
      ["en"], 1);
    return pieceOf(specs.find((s) => s.kind === "story")!, "instagram");
  };

  it("goes to Instagram with no caption and no hashtags", async () => {
    const p = await story();
    const { c, seams } = rig();
    const r = await postPiece(p, approve(p), slot, seams);
    expect(r.ok).toBe(true);
    const sent = c.instagram.sent[0]!;
    expect(sent.kind).toBe("story");
    expect(sent.caption).toBe("");
    expect(sent.hashtags).toEqual([]);
  });

  it("is refused on TikTok and YouTube", async () => {
    const p = await story();
    for (const n of ["tiktok", "youtube"] as const) {
      const q = { ...p, network: n };
      const r = await postPiece(q, approve(q), slot, rig().seams);
      expect(r).toMatchObject({ ok: false, code: "wrong-network" });
    }
  });
});

describe("slots over a period of any length (LEDGER 4nr)", () => {
  it("spreads 9 slots over 45 days across a year end, none outside", () => {
    const slots = periodSlots("2026-12-20-45d", 16);
    expect(slots).toHaveLength(16);
    expect(slots[0]!.date).toBe("2026-12-20");
    for (const s of slots) {
      expect(s.date >= "2026-12-20" && s.date <= "2027-02-02").toBe(true);
    }
    expect(new Set(slots.map((s) => s.date)).size).toBe(16);
    expect(slots.some((s) => s.date.startsWith("2027-01"))).toBe(true);
  });
  it("starts no sooner than `from`, and gives none for a month", () => {
    expect(periodSlots("2026-12-20-45d", 3, "19:30", "2027-01-10")[0]!.date)
      .toBe("2027-01-10");
    expect(periodSlots("2026-12", 3)).toEqual([]);
  });
});

describe("run marks never reach a client (cm-ss-runs)", () => {
  it("strips marks from caption, title and alt text", async () => {
    const { wordsOf } = await import("../src/words");
    const spec = { id: "m1", kind: "picture", topic: "t",
      hook: "A cot that is **safe** and ==calm==", cover: "Cot ~glow~",
      beats: [{ t: 0, picture: "a *cot* in a room", voice: "",
        text: "Sleep ==safe==" }] } as unknown as PieceSpec;
    for (const network of ["instagram", "youtube"] as Network[]) {
      const w = wordsOf(pieceOf(spec, network));
      const all = [w.caption, w.title ?? "", w.altText].join("|");
      expect(all).not.toMatch(/[*~=]/);
      expect(w.caption).toContain("A cot that is safe and calm");
    }
  });
});
