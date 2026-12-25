// LIVE PROOF (LEDGER 4kg) of W-METER-CEILINGS: two pieces of a released
// calendar rendered through the built host's own tool host (the meter
// wired as production wires it) on the real studio renderer. One piece
// shows on Instagram, whose page states a width ceiling; one on
// Snapchat, whose pages state none. Set LIVE_OUT to keep the story.
import { appendFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingTaskId, marketingTodoOf,
} from "@payroll/marketing/marketing";
import { COMPOSITION, skipReason } from "../../media-studio/tests/kit";
import { document } from "../../marketing/tests/marketing/services/people-kit";
import { createCited } from
  "../../marketing/tests/marketing/services/inputs-kit";
import { freshDb, host } from "./kit";

const C = "ceil-bakery";
const PERIOD = "2026-12-01-31d";
const SIGNED = { signOff: { by: "creative-director", date: "2026-12-05" } };
const SLOTS = [{ key: "rim-202702-001", platform: "instagram" },
  { key: "rim-202702-002", platform: "snapchat" }];
const out = process.env.LIVE_OUT;
if (out) writeFileSync(out, "");
const say = (s: string) => { if (out) appendFileSync(out, `${s}\n`); };

type H = Awaited<ReturnType<typeof host>>;

async function put(h: H, name: string, more: object, key?: string,
  edit?: (b: any) => void) {
  const d: any = document(name, C, more);
  edit?.(d.body);
  const w = await createCited(h.ports.store, C,
    { ...d, ...(key ? { key } : {}) } as never);
  if (!w.ok) throw new Error(`${name}: ${w.message}`);
}

async function plan(h: H) {
  await put(h, "content-calendar", { status: "released",
    clientApproval: { name: "Sam Owner", role: "founder", date:
      "2026-12-05", proof: "signed in" }, release: { by: "Sam Owner",
      date: "2026-12-05", level: 1 } }, undefined, (b) => {
    b.postSlots[0].platform = SLOTS[0]!.platform;
    b.postSlots[1].platform = SLOTS[1]!.platform;
    b.postContent[0].contentType = "static";
    b.postContent[1].contentType = "static";
  });
  for (const s of SLOTS) {
    await put(h, "production-plan", SIGNED, s.key,
      (b) => { b.piece.kind = "picture"; b.piece.ratios = ["1:1"]; });
  }
}

async function maker(h: H, key: string) {
  const step: any = { kind: "start", artifact: "design-deliverable",
    version: 1, period: PERIOD, by: "graphic-designer", key };
  const task = { id: marketingTaskId(C, step), client: C, agent:
    "graphic-designer" as never, artifact: "design-deliverable" as never,
  step: "start", version: 1, key, todo: marketingTodoOf(step),
  builtFrom: [], period: PERIOD, state: "running" as const,
  createdAt: "2026-12-07T09:00:00.000Z" };
  await h.ports.store.create(C, "task", task);
  return h.queue.tools.forRun({ client: C, agent: "graphic-designer" as
    never, task, step });
}

const scene = (key: string, px: number) => {
  const comp = JSON.parse(COMPOSITION);
  comp.canvas = { ...comp.canvas, width: px, height: px };
  return { piece: key, route: "composition", mode: "stills",
    source: JSON.stringify(comp), times: [0.2],
    size: { width: 1200, height: 1200 } };
};

describe("LIVE: a render is made at the size its places show", () => {
  it.skipIf(skipReason() !== null)("records places, ceiling and size",
    async () => {
      const h = await host(await freshDb());
      await plan(h);
      say("W-METER-CEILINGS live run: the built host, the real studio "
        + "renderer; the pieces are the calendar's two picture slots.");
      for (const [i, s] of SLOTS.entries()) {
        const t = await maker(h, s.key);
        const tries = i === 0 ? [1200, 1080] : [1200];
        for (const px of tries) {
          const a: any = await t.call("media_render" as never,
            scene(s.key, px) as never);
          say(`${s.platform} ${s.key}: canvas ${px} -> ${a.ok ? "made"
            : `refused: ${String(a.message).slice(0, 160)}`}`);
          if (i === 0 && px === 1200) expect(a.ok).toBe(false);
          else expect(a.ok, a.message).toBe(true);
        }
      }
      const jobs: any = await h.ports.store.list(C, "media-job");
      const rows = jobs.records.map((r: any) => r.record);
      for (const j of rows) {
        say(`job ${j.stepId} piece ${j.piece.slice(0, 8)} attempt `
          + `${j.attempt} state ${j.state}`);
        say(`  destinations: ${JSON.stringify(j.sizing?.destinations)}`);
        say(`  asked: ${JSON.stringify(j.sizing?.requested)}`);
        say(`  ceiling used: ${JSON.stringify(j.sizing?.uses)}`);
        say(`  size made (right size): ${JSON.stringify(j.rightSize)}`);
      }
      const ig = rows.filter((j: any) =>
        j.sizing?.destinations[0].platform === "instagram");
      const sn = rows.filter((j: any) =>
        j.sizing?.destinations[0].platform === "snapchat");
      expect(ig[0].rightSize).toMatchObject({ width: 1080, height: 1080 });
      expect(ig.map((j: any) => j.state)).toEqual(["refused", "succeeded"]);
      expect(sn[0].rightSize).toMatchObject({ width: 1200, height: 1200 });
      expect(sn[0].sizing.uses[0].note).toBe("no stated ceiling");
    }, 240_000);
});
