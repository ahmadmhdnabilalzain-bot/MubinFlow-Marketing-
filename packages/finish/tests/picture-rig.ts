// The rig of the picture act: a client with a signed production plan
// (a picture, designed for the ratios given) and a signed design
// deliverable, the tool host over the finishing package's runner, and
// a made-up studio that draws a layout at any canvas.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "@payroll/marketing/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  CLIENT, PERIOD, m2aRig, storeDoc,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { finishRunner } from "../src";
import { BRAND, poster } from "./picture-kit";

export const PIECE = "k1";
const signed = { signOff: { by: "creative-director", date: "2026-12-06" } };

export async function pictureRig(ratios: string[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "picture-rig-"));
  const r = await m2aRig();
  await storeDoc(r, "production-plan", 1, "signed-off", signed, CLIENT,
    false, (b: any) => ({ ...b, piece: { ...b.piece, kind: "picture",
      ratios } }));
  await storeDoc(r, "design-deliverable", 1, "signed-off", signed,
    CLIENT, false, (b: any) => ({ ...b, designSpecification: {
      ...b.designSpecification, colour: { ...b.designSpecification.colour,
        swatches: BRAND.map((c) => ({ token: c.name, hex: c.hex })) } } }));
  const drawn: string[] = [];
  const layout = async (_c: string, _comp: string, q: { ratio: string;
    width: number; height: number }) => {
    drawn.push(`${q.ratio} ${q.width}x${q.height}`);
    const f = path.join(dir, `draw-${drawn.length}.png`);
    poster(f, q.width, q.height);
    return { ok: true as const, bytes: new Uint8Array(fs.readFileSync(f)) };
  };
  const { ports } = r;
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, { finish: {
    runner: finishRunner({ files: ports.files, work: dir, layout }) } });
  const keep = async (name: string, bytes: Uint8Array | string,
    purpose: string, extension: string) => {
    const w = await ports.files.put(CLIENT, { purpose: purpose as never,
      extension, bytes: typeof bytes === "string"
        ? new TextEncoder().encode(bytes) : bytes });
    if (!w.ok) throw new Error(`${name}: ${w.message}`);
    return w.ref;
  };
  async function run(agent: string, artifact: string) {
    const step = { kind: "start", artifact, version: 1, period: PERIOD,
      by: agent, key: PIECE } as MarketingStep;
    const now = await ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: "start",
      version: 1, key: PIECE, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await ports.store.create(CLIENT, "task", task);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  }
  return { ...r, ports, run, keep, drawn, dir };
}
