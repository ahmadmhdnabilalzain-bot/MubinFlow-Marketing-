// The picture act on the built host: the graphic designer's call
// reaches the finishing runner the host wires, the studio draws the
// layout of each ratio the signed plan designed (a lossless still from
// the page), each file passes its profile, one finishing act is kept
// for each with its profile, and the posts of the two slots, one on
// Instagram and one on LinkedIn, are made and wait for the client.
import { describe, expect, it } from "vitest";
import {
  marketingActsOf, marketingMakePosts, marketingPieceIdOf, marketingTaskId,
  marketingTodoOf,
} from "@payroll/marketing/marketing";
import { measureFile } from "@payroll/marketing-delivery-profiles";
import { COMPOSITION, skipReason } from "../../media-studio/tests/kit";
import { document } from "../../marketing/tests/marketing/services/people-kit";
import { workRound } from "@payroll/marketing-queue";
import { createCited } from
  "../../marketing/tests/marketing/services/inputs-kit";
import { freshDb, host } from "./kit";

const C = "pic-bakery";
const SIGNED = { signOff: { by: "creative-director", date: "2026-12-05" } };
const SLOTS = [{ key: "rim-202702-001", profile: "instagram.feed-image",
  platform: "instagram" }, { key: "rim-202702-002",
  profile: "linkedin.link-image", platform: "linkedin" }];

type H = Awaited<ReturnType<typeof host>>;

async function put(h: H, name: string, more: object, key?: string,
  edit?: (b: any) => void) {
  const d: any = document(name, C, more);
  edit?.(d.body);
  const w = await createCited(h.ports.store, C,
    { ...d, ...(key ? { key } : {}) } as never);
  if (!w.ok) throw new Error(`${name}: ${w.message}`);
}

async function stored(h: H, purpose: string, ext: string, v: unknown) {
  const bytes = v instanceof Uint8Array ? v
    : new TextEncoder().encode(JSON.stringify(v));
  const w = await h.ports.files.put(C, { purpose: purpose as never,
    extension: ext, bytes });
  if (!w.ok) throw new Error(w.message);
  return w.ref;
}

async function signedSlots(h: H) {
  await put(h, "content-calendar", { status: "released",
    clientApproval: { name: "Sam Owner", role: "founder", date:
      "2026-12-05", proof: "signed in" }, release: { by: "Sam Owner",
      date: "2026-12-05", level: 1 } }, undefined, (b) => {
    b.postSlots[1].platform = "linkedin";
    b.postContent[0].contentType = "static";
    b.postContent[1].contentType = "static";
  });
  for (const s of SLOTS) {
    await put(h, "production-plan", SIGNED, s.key, (b) => {
      b.piece.kind = "picture";
      b.piece.ratios = ["1:1", "4:5", "1.91:1"];
    });
    await put(h, "design-deliverable", SIGNED, s.key);
    await put(h, "copy-deliverable", SIGNED, s.key);
  }
}

async function sheet(h: H, piece: string) {
  const comp = JSON.parse(COMPOSITION);
  comp.canvas = { ...comp.canvas, width: 1200, height: 1200 };
  comp.safe = { top: 90, bottom: 90, left: 22, right: 22 };
  const composition = await stored(h, "request-sheet", "json", {
    route: "composition", source: JSON.stringify(comp), files: [] });
  const r: any = await h.ports.media.renderPiece(C, { piece, route:
    "composition", source: composition, mode: "stills", times: [0.2] });
  if (!r.ok) throw new Error(r.message);
  const png: any = await h.ports.files.read(C, r.rendered.frames[0].ref);
  const master = await stored(h, "media", "png", png.bytes);
  return stored(h, "request-sheet", "json", { pictures: [{ master,
    ratio: "1:1", composition, at: 0.2 }] });
}

async function designer(h: H, key: string) {
  const step: any = { kind: "start", artifact: "design-deliverable",
    version: 1, period: "2026-12-01-31d", by: "graphic-designer", key };
  const task = { id: marketingTaskId(C, step), client: C, agent:
    "graphic-designer" as never, artifact: "design-deliverable" as never,
  step: "start", version: 1, key, todo: marketingTodoOf(step),
  builtFrom: [], period: "2026-12-01-31d", state: "running" as const,
  createdAt: "2026-12-07T09:00:00.000Z" };
  await h.ports.store.create(C, "task", task);
  return h.queue.tools.forRun({ client: C, agent: "graphic-designer" as
    never, task, step });
}

describe("film_finish export-picture on the built host", () => {
  // needs the studio assets (`pnpm assets` in packages/studio)
  it.skipIf(skipReason() !== null)(
    "makes a file for each slot's platform and the posts wait",
    async () => {
      const h = await host(await freshDb(), { shotDeps: { gateOpen: () => true,
        brief: () => "brief-1" } });
      // finishing acts are units of the queue: a worker serves them
      const stop = { v: false };
      const loop = (async () => {
        while (!stop.v) {
          const n = await workRound({ db: h.db, now: () => Date.now(),
            handlers: h.queue.handlers, id: "pic-worker", slots: 2,
            settings: h.queue.settings, budgetFallback:
              h.config.queue.dailyBudgetMicros }).catch(() => 0);
          if (n === 0) await new Promise((f) => setTimeout(f, 20));
        }
      })();
      // a failed assert still stops the worker
      try {
        await signedSlots(h);
        const posts: string[] = [];
        for (const s of SLOTS) {
          const t = await designer(h, s.key);
          const call = async (x: object) => (await t.call("film_finish" as
            never, { client: C, piece: s.key, ...x } as never)) as any;
          const a = await call({ act: "export-picture", key: "key-pic-" +
            s.platform, timeline: await sheet(h, s.key),
          profiles: [s.profile] });
          expect(a.ok, a.message).toBe(true);
          const w = await call({ act: "wait", job: a.output.job });
          expect(w.output.state, w.output.why).toBe("done");
          const f = w.output.pictures[0];
          const b: any = await h.ports.files.read(C, f.ref);
          const m = await measureFile(await toDisk(b.bytes));
          expect([m.format, m.width, m.height]).toEqual(["jpg", f.width,
            f.height]);
          expect(f.from).toBe("re-rendered");
          const acts = await marketingActsOf(h.ports.store, C,
            marketingPieceIdOf(C, s.key, "slot"));
          expect(acts.map((x) => [x.act, x.profile, x.outcome])).toEqual([[
            "export-picture", s.profile, "done"]]);
          posts.push(f.ref);
        }
        const made = await marketingMakePosts(h.ports.store, C);
        const mine = made.filter((x) => posts.length && SLOTS.some((s) =>
          x.slot.replace(/_/g, "-") === s.key));
        expect(mine.map((x) => [x.platform, x.why])).toEqual([
          ["instagram", undefined], ["linkedin", undefined]]);
        const held = ((await h.ports.store.list(C, "action")) as any).records
          .map((r: any) => r.record).filter((a: any) =>
            a.state === "held" && a.allowedBy.by === "awaiting");
        expect(held.map((a: any) => a.platform).sort()).toEqual(
          ["instagram", "linkedin"]);
      } finally {
        stop.v = true; await loop;
      }
    }, 240_000);
});

let count = 0;
async function toDisk(bytes: Uint8Array) {
  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const dir = mkdtempSync(`${tmpdir()}/host-pic-`);
  writeFileSync(`${dir}/f.jpg`, bytes);
  if (process.env.PIC_DIR) writeFileSync(`${process.env.PIC_DIR}/`
    + `${count++}.jpg`, bytes);
  return `${dir}/f.jpg`;
}
