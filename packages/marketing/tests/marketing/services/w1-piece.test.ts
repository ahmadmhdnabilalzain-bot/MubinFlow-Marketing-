import { describe, expect, it } from "vitest";
import { marketingOrchestrator, marketingReadView }
  from "../../../src/marketing";
import { marketingKeyedId } from "../../../src/marketing/services/common";
import { fx, job } from "../kit";
import { marketingStepsOf, marketingTriggers }
  from "../../../src/marketing/services/orchestrator-steps";
import { marketingPieceIdOf }
  from "../../../src/marketing/services/orchestrator-run";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  CLIENT, PERIOD, approveAsClient, askAsClient, docOf, 
} from "./m2a-kit";
import {
  PICTURE_KEY, PIECE_IDS, VIDEO_KEY, calendarBody, onlyPieces, planned,
  w1Rig, type W1Rig,
} from "./w1-kit";

// The scripted production plan declares that its piece is generated and
// needs compositing, so a video runs the whole path: the plan of each
// generated asset, the cut, the three passes, the final.
const VIDEO_CHAIN = ["creative-brief", "copy-deliverable", "video-brief",
  "production-plan", "generation-plan", "rough-cut", "grade-pass",
  "sound-pass", "composite-pass", "video-deliverable"];
// every still has its plan, a generated one the plan of its picture too
const PICTURE_CHAIN = ["creative-brief", "copy-deliverable",
  "production-plan", "design-deliverable"];
const STILL_CHAIN = ["creative-brief", "copy-deliverable",
  "production-plan", "generation-plan", "design-deliverable"];

async function walkPieces(r: W1Rig, skip: (s: MarketingStep) => boolean =
  () => false) {
  const order = (s: readonly MarketingStep[]) =>
    onlyPieces(s).filter((x) => !skip(x));
  const out = [];
  for (let i = 0; i < 4; i += 1) {
    const w = await r.make({ order }).runClient({ client: CLIENT,
      period: PERIOD });
    if (!w.ok) throw new Error(w.message);
    out.push(w.walk);
    if (w.walk.ran.length === 0) break;
  }
  return out;
}

async function made(r: W1Rig) {
  const l = await r.ports.store.list(CLIENT, "document");
  if (!l.ok) throw new Error(l.message);
  const piece = l.records.map((x) => x.record).filter((d) =>
    PIECE_IDS.includes(d.envelope.artifact) && d.key !== undefined);
  const of = (key: string) => piece.filter((d) => d.key === key)
    .map((d) => `${d.envelope.artifact}@${d.envelope.status}`).sort();
  return { of, all: piece };
}

const names = (xs: string[]) => xs.map((x) => x.split("@")[0]).sort();

describe("a released calendar starts the documents of each slot", () => {
  it("calls for ten documents of the video, five of the picture",
    async () => {
      const r = await w1Rig();
      await planned(r);
      const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
        PERIOD);
      if (!v.ok) throw new Error(v.message);
      const t = await marketingTriggers(r.ports.store, v.view) as
        { artifact: string; key: string; conditions?: string[] }[];
      const of = (k: string) => t.filter((x) => x.key === k)
        .map((x) => x.artifact).sort();
      expect(of(VIDEO_KEY)).toEqual([...VIDEO_CHAIN].sort());
      expect(of(PICTURE_KEY)).toEqual([...STILL_CHAIN].sort());
      expect(t.find((x) => x.key === VIDEO_KEY)?.conditions).toEqual([
        "asset-carries-copy", "piece-carries-arabic", "piece-is-video"]);
      expect(t.find((x) => x.key === PICTURE_KEY)?.conditions)
        .toEqual(["asset-carries-copy", "piece-is-still"]);
    });

  it("walks the video to the client's approval of the deliverable",
    async () => {
      const r = await w1Rig();
      await planned(r);
      const walks = await walkPieces(r);
      const m = await made(r);
      expect(names(m.of(VIDEO_KEY))).toEqual([...VIDEO_CHAIN].sort());
      expect(names(m.of(PICTURE_KEY))).toEqual([...PICTURE_CHAIN].sort());
      const done = (k: string, a: string) => m.of(k)
        .find((x) => x.startsWith(a));
      expect(done(VIDEO_KEY, "video-deliverable"))
        .toBe("video-deliverable@signed-off");
      const last = walks[walks.length - 2] ?? walks[0];
      const waits = (last?.waiting ?? []).map((s) =>
        `${s.kind} ${s.artifact} ${s.key} ${s.by}`);
      expect(waits).toContain(
        `client-approve video-deliverable ${VIDEO_KEY} client`);
      expect(m.all.every((d) => d.envelope.status !== "released")).toBe(true);
    }, 60_000);

  it("starts each document only after the one before it", async () => {
    const r = await w1Rig();
    await planned(r);
    const walks = await walkPieces(r);
    const l = await r.ports.store.list(CLIENT, "task");
    if (!l.ok) throw new Error(l.message);
    const slot = new Map(l.records.map((x) => [x.record.id, x.record.key]));
    const starts = walks.flatMap((w) => w.ran).filter((x) =>
      x.step === "start").map((x) => `${slot.get(x.task)} ${x.artifact}`);
    const after = (key: string, a: string, b: string) => {
      expect(starts).toContain(`${key} ${b}`);
      expect(starts.indexOf(`${key} ${a}`), a)
        .toBeGreaterThan(starts.indexOf(`${key} ${b}`));
    };
    for (let i = 1; i < VIDEO_CHAIN.length; i += 1) {
      after(VIDEO_KEY, VIDEO_CHAIN[i]!, VIDEO_CHAIN[i - 1]!);
    }
    after(PICTURE_KEY, "production-plan", "creative-brief");
    after(PICTURE_KEY, "design-deliverable", "production-plan");
  }, 60_000);

  it("keeps the picture as it was: no video document for it", async () => {
    const r = await w1Rig();
    await planned(r);
    await walkPieces(r);
    const m = await made(r);
    for (const a of ["video-brief", "generation-plan",
      "rough-cut", "video-deliverable"]) {
      expect(names(m.of(PICTURE_KEY))).not.toContain(a);
    }
    expect(names(m.of(VIDEO_KEY))).not.toContain("design-deliverable");
  }, 60_000);

  it("waits on the person's release after the client approves",
    async () => {
      const r = await w1Rig();
      await planned(r);
      await walkPieces(r);
      await approveAsClient(r, [{ artifact: "video-deliverable",
        version: 1 }]);
      const w = await walkPieces(r);
      const waits = (w[0]?.waiting ?? []).map((s) =>
        `${s.kind} ${s.artifact} ${s.by}`);
      expect(waits.some((x) => x.startsWith("release video-deliverable")))
        .toBe(true);
      const d = await docOf(r, "video-deliverable", 1);
      expect(d?.record.envelope.status).toBe("signed-off");
    }, 60_000);
});

describe("nothing starts on a skipped prerequisite, signer or reviewer",
  () => {
    const startedOf = async (r: W1Rig, key: string) =>
      names((await made(r)).of(key));

    it("holds every document of a client who writes Arabic, with no sheet",
      async () => {
        const r = await w1Rig();
        await planned(r, calendarBody(), ["arabic-brand-sheet"]);
        await walkPieces(r);
        expect(await startedOf(r, VIDEO_KEY)).toEqual([]);
        expect(await startedOf(r, PICTURE_KEY)).toEqual([]);
      }, 60_000);

    it("lets an English client's video go on with no Arabic sheet",
      async () => {
      const r = await w1Rig();
      const p: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
      await r.ports.store.replace(CLIENT, "profile",
        { ...p.record, languages: ["en"] }, p.version);
      const b = calendarBody();
      b["postMessage"] = (b["postMessage"] as { language: string }[])
        .map((m) => ({ ...m, language: "en" }));
      await planned(r, b, ["arabic-brand-sheet"]);
      await walkPieces(r);
      expect(await startedOf(r, VIDEO_KEY)).toEqual([...VIDEO_CHAIN].sort());
    }, 60_000);

    it("starts no copy without a signed creative direction", async () => {
      const r = await w1Rig();
      await planned(r, calendarBody(), ["creative-direction"]);
      await walkPieces(r);
      expect(await startedOf(r, VIDEO_KEY)).toEqual(["creative-brief"]);
      // the plan of a still rests on its brief alone; its design waits
      expect(await startedOf(r, PICTURE_KEY))
        .toEqual(["creative-brief", "production-plan"]);
    }, 60_000);

    it("starts a slot's brief with no client request", async () => {
      const r = await w1Rig();
      await planned(r, calendarBody(), ["work-request"]);
      await walkPieces(r);
      expect(await startedOf(r, VIDEO_KEY)).toEqual([...VIDEO_CHAIN].sort());
      expect(await startedOf(r, PICTURE_KEY))
        .toEqual([...PICTURE_CHAIN].sort());
    }, 60_000);

    it("starts no production plan until the video brief is signed",
      async () => {
        const r = await w1Rig();
        await planned(r);
        await walkPieces(r, (s) => s.artifact === "video-brief"
          && s.kind === "sign-off");
        expect(await startedOf(r, VIDEO_KEY)).toEqual(
          ["copy-deliverable", "creative-brief", "video-brief"]);
      }, 60_000);

    it("starts no video deliverable until the plan is signed (it has no"
      + " reviewer)", async () => {
        for (const kind of ["sign-off"]) {
          const r = await w1Rig();
          await planned(r);
          await walkPieces(r, (s) => s.artifact === "production-plan"
            && s.kind === kind);
          expect(await startedOf(r, VIDEO_KEY),
            `without ${kind}`).not.toContain("video-deliverable");
        }
      }, 60_000);

    it("never signs a video deliverable whose review is skipped",
      async () => {
        const r = await w1Rig();
        await planned(r);
        await walkPieces(r, (s) => s.artifact === "video-deliverable"
          && s.kind === "review");
        const m = await made(r);
        expect(m.of(VIDEO_KEY).find((x) =>
          x.startsWith("video-deliverable"))).not.toBe(
          "video-deliverable@signed-off");
      }, 60_000);
  });

describe("the piece of a slot is the one the render tool makes", () => {
  it("stops a slot's documents when its piece is past its ceiling",
    async () => {
      const r = await w1Rig();
      await planned(r);
      const id = marketingKeyedId("piece", CLIENT, VIDEO_KEY);
      const stored = await r.ports.store.create(CLIENT, "piece", fx("piece",
        CLIENT, { id, jobs: [], actualCost: 0, state: "in-production" }));
      if (!stored.ok) throw new Error(stored.message);
      const spent = await r.ports.store.create(CLIENT, "media-job", job(10,
        CLIENT, { piece: id, stepId: "shot-1-gen", actualCost: 3_500_000,
          state: "rejected", result: "files/demo-bakery/out.mp4",
          attempt: 1, createdAt: "2026-12-06T09:10:00Z" }));
      if (!spent.ok) throw new Error(spent.message);
      const w = await r.make({ order: onlyPieces })
        .runClient({ client: CLIENT, period: PERIOD });
      expect(w.ok && w.walk.stopped.some((s) => /ceiling/.test(s.why)))
        .toBe(true);
      const m = await made(r);
      expect(m.of(VIDEO_KEY)).toEqual([]);
      expect(m.of(PICTURE_KEY).length).toBeGreaterThan(0);
    }, 60_000);
});

describe("a slot that does not read is held and said so", () => {
  it("starts nothing for it and lists it as blocked", async () => {
    const r = await w1Rig();
    await planned(r);
    const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
      PERIOD);
    if (!v.ok) throw new Error(v.message);
    // The store keeps only calendars that read; the engine is asked as
    // if one slot said a language the data does not know.
    const docs = v.view.docs.map((d) => d.envelope.artifact
      === "content-calendar" ? { ...d, body: { ...(d.body as object),
        postMessage: (d.body as { postMessage: object[] }).postMessage
          .map((m, i) => (i === 0 ? { ...m, language: "arabic" } : m)) } }
      : d);
    const view = { ...v.view, docs };
    const trig = await marketingTriggers(r.ports.store, view);
    expect(trig.some((t) => (t as { key: string }).key === VIDEO_KEY))
      .toBe(false);
    expect(trig.some((t) => (t as { key: string }).key === PICTURE_KEY))
      .toBe(true);
    const s = marketingStepsOf(view, trig);
    expect(s.ok && s.blocked.some((x) => x.key === VIDEO_KEY
      && /language/.test(x.why))).toBe(true);
  });
});

describe("the id of a piece is decided by where the step came from", () => {
  it("is shared by the orchestrator and the render tool", async () => {
    const { marketingPieceIdFor, marketingPieceIdOf: of } = await import(
      "../../../src/marketing/services/piece-id");
    const r = await w1Rig();
    const key = "00000000-0000-4000-8000-0000000000a1";
    // no request: a slot, even for a key that looks like an id
    expect(await marketingPieceIdFor(r.ports.store, CLIENT, key,
      "video-deliverable")).toBe(of(CLIENT, key, "slot"));
    expect(await marketingPieceIdFor(r.ports.store, CLIENT, key,
      "campaign-build")).toBe(of(CLIENT, key, "campaign"));
    await askAsClient(r, key);
    expect(await marketingPieceIdFor(r.ports.store, CLIENT, key,
      "work-request")).toBe(key);
  });
  it("keeps a slot and a campaign of one key two pieces", () => {
    expect(marketingPieceIdOf(CLIENT, VIDEO_KEY, "slot")).toBe(
      marketingKeyedId("piece", CLIENT, VIDEO_KEY));
    expect(marketingPieceIdOf(CLIENT, VIDEO_KEY, "campaign"))
      .not.toBe(marketingPieceIdOf(CLIENT, VIDEO_KEY, "slot"));
  });
  it("is the piece the render tool made for the slot", async () => {
    const r = await w1Rig();
    await planned(r);
    await walkPieces(r);
    const l = await r.ports.store.list(CLIENT, "piece");
    const ids = l.ok ? l.records.map((x) => x.record.id) : [];
    expect(ids).toEqual([marketingPieceIdOf(CLIENT, VIDEO_KEY, "slot")]);
    const k = l.ok ? l.records[0]?.record.kind : undefined;
    expect(k).toBe("short-video");
  }, 60_000);
});

describe("a render step is never the next paid step of a piece", () => {
  const render = (n: number) => ({ id: `render-draft-${n}`, kind: "render",
    estimate: 0, provider: "none", requestSheet: "r" });
  async function over(steps: (paid: object[]) => object[], cost: number) {
    const r = await w1Rig();
    await planned(r);
    const id = marketingKeyedId("piece", CLIENT, VIDEO_KEY);
    const base = fx("piece", CLIENT, { id, jobs: [], actualCost: 0,
      state: "in-production" }) as { steps: object[] };
    const piece = { ...base, steps: steps(base.steps) };
    const made = await r.ports.store.create(CLIENT, "piece", base as never);
    if (!made.ok) throw new Error(made.message);
    if (cost > 0) {
      const spent = await r.ports.store.create(CLIENT, "media-job", job(10,
        CLIENT, { piece: id, stepId: "shot-1-gen", actualCost: cost,
          state: "rejected", result: "files/demo-bakery/out.mp4",
          attempt: 1, createdAt: "2026-12-06T09:10:00Z" }));
      if (!spent.ok) throw new Error(spent.message);
    }
    const real = r.ports.store;
    const store = new Proxy(real, { get: (t, k) => k === "get"
      ? async (c: string, coll: string, key: string) => coll === "piece"
        && key === id ? { ok: true, record: piece, version: 1 }
        : t.get(c, coll as never, key) : (t as any)[k] });
    const o = marketingOrchestrator({ ...r.ports, store } as never,
      { run: r.host.capabilities.run, tools: r.tools, meter: r.meter },
      { order: onlyPieces });
    return o.runClient({ client: CLIENT, period: PERIOD });
  }
  it("does not stop the documents of a piece with only renders", async () => {
    const w = await over(() => [render(1), render(2)], 0);
    expect(w.ok && w.walk.stopped).toEqual([]);
    expect(w.ok && w.walk.ran.length).toBeGreaterThan(0);
  }, 60_000);
  it("still stops a piece whose paid step is over its ceiling", async () => {
    const w = await over((paid) => [render(1), ...paid], 3_500_000);
    expect(w.ok && w.walk.stopped.some((x) => /ceiling/.test(x.why)))
      .toBe(true);
  }, 60_000);
});

describe("a video deliverable must cite what the host rendered", () => {
  it("is not stored when the designer does not render and cite",
    async () => {
      const r = await w1Rig({ deaf: true }, {}, false);
      await planned(r);
      await walkPieces(r);
      const m = await made(r);
      expect(names(m.of(VIDEO_KEY))).not.toContain("video-deliverable");
      expect(names(m.of(VIDEO_KEY))).toContain("production-plan");
    }, 60_000);
});
