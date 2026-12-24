// The proof: an agent's paid request runs the whole path, with the
// providers scripted. The estimate, the engine's money and attempt
// rules (the meter), the call, the stored file, the actual cost, the
// record. The steps the meter and the store take here are the ones a
// tool must take for the agent; see the report for what is missing.
import { beforeAll, describe, expect, it } from "vitest";
import {
  addPiece, rig as meterRig, uid,
} from "../../marketing/tests/marketing/services/kit";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createGeneratingMedia } from "../src";
import {
  CLIENT, falQueue, openGate, request, scripted, sheet, sha, dec,
} from "./kit";
import { injectGate, openGate as openMake }
  from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openMake()));

const STEP = "shot-1-gen";

async function wired(http: any) {
  const m = await meterRig();
  const minted: any = marketingMintCapabilities({}, ["media-fal"]);
  const key: any = await m.host.ports.secrets.seal("operator",
    { purpose: "media-fal", value: crypto.randomUUID() });
  const media = createGeneratingMedia({ firstShot: openGate(),
    noteCheck: async () => ({ notes: [], sections: [] }),
    inner: m.host.ports.media, files: m.host.ports.files,
    clock: m.host.ports.clock, http, sleep: async () => {},
    keys: { secrets: m.host.ports.secrets, cap: minted.capabilities.adapter,
      holder: "operator", slots: { fal: { name: "media-fal-key",
        ref: key.ref }, elevenlabs: { name: "media-elevenlabs-key" } } } });
  await addPiece(m, 1, { estimate: 100_000, steps: [{ id: STEP,
    kind: "generate", estimate: 100_000, provider: "fal" }] });
  return { m, media };
}

const jobFor = (n: number, ref: string, estimate: number) => ({
  id: uid(n), step: "generate", component: "shot-1", kind: "image",
  provider: "fal", model: "nano_banana_3", requestSheet: ref,
  asked: { width: 1024, height: 1024, format: "png" },
  rightSize: { width: 2048, height: 2048, format: "png" }, estimate,
  createdAt: "2026-12-06T09:30:00Z" });

describe("an agent's paid picture, start to record", () => {
  it("runs estimate, rules, call, file, cost and record", async () => {
    const s = falQueue();
    const { m, media } = await wired(s.http);
    const ref = await sheet({ files: m.host.ports.files } as any,
      { kind: "image", prompt: "a loaf on a wooden table" });
    const ask = request("image", { requestSheet: ref, piece: uid(1),
      stepId: STEP });
    // 1. The estimate, from the table.
    const est: any = await media.estimate(CLIENT, ask);
    expect(est).toEqual({ ok: true, estimate: 57_181 });
    // 2. The engine's rules, and the job written in one go.
    const may: any = await m.meter.mayAttempt({ client: CLIENT,
      piece: uid(1), step: STEP, callEstimate: est.estimate });
    expect(may).toMatchObject({ ok: true, attemptNumber: 1 });
    const job = jobFor(10, ref, est.estimate);
    const start: any = await m.meter.startAttempt({ client: CLIENT,
      piece: uid(1), step: STEP, job });
    expect(start).toMatchObject({ ok: true, attemptNumber: 1 });
    // 3. The call, once; 4. the stored file and its record.
    const gen: any = await media.generate(CLIENT, ask);
    expect(gen.ok).toBe(true);
    // one submit; the status, the result and the file are reads.
    expect(s.seen.filter((x) => x.method === "POST")).toHaveLength(1);
    const file: any = await m.host.ports.files.read(CLIENT, gen.result);
    expect(sha(file.bytes)).toBe(gen.hash);
    const made = JSON.parse(dec((await m.host.ports.files.read(CLIENT,
      gen.provenance) as any).bytes));
    expect(made).toMatchObject({ made: true, provider: "fal",
      model: "nano_banana_3", requestSheetHash: sha(
        dec((await m.host.ports.files.read(CLIENT, ref) as any).bytes)) });
    // 5. The actual cost into the meter, once for the job.
    const cost: any = await m.meter.recordCost({ client: CLIENT,
      source: { type: "job", id: job.id }, provider: "fal",
      cost: gen.actualCost, piece: uid(1) });
    expect(cost).toMatchObject({ ok: true, already: false });
    const again: any = await m.meter.recordCost({ client: CLIENT,
      source: { type: "job", id: job.id }, provider: "fal",
      cost: gen.actualCost, piece: uid(1) });
    expect(again).toMatchObject({ ok: true, already: true });
    // 6. The job record, settled by the caller from what came back.
    const cur: any = await m.host.ports.store.get(CLIENT, "media-job",
      job.id);
    const done: any = await m.host.ports.store.replace(CLIENT, "media-job",
      { ...cur.record, state: "succeeded", result: gen.result,
        actualCost: gen.actualCost }, cur.version);
    expect(done.ok).toBe(true);
    const back: any = await m.host.ports.store.get(CLIENT, "media-job",
      job.id);
    expect(back.record).toMatchObject({ state: "succeeded",
      actualCost: gen.actualCost, result: gen.result, attempt: 1 });
  });
  it("is stopped by the rules before any money moves", async () => {
    const s = falQueue();
    const { m, media } = await wired(s.http);
    const ref = await sheet({ files: m.host.ports.files } as any,
      { kind: "image", prompt: "a loaf" });
    // A call dearer than the piece may spend: the engine refuses.
    const dear: any = await m.meter.mayAttempt({ client: CLIENT,
      piece: uid(1), step: STEP, callEstimate: 900_000 });
    expect(dear).toMatchObject({ ok: false });
    // Two attempts are allowed; the third is refused, and the caller
    // that obeys the meter never reaches `generate`.
    for (const n of [10, 11]) {
      const r: any = await m.meter.startAttempt({ client: CLIENT,
        piece: uid(1), step: STEP, job: jobFor(n, ref, 57_181) });
      expect(r.ok).toBe(true);
      const cur: any = await m.host.ports.store.get(CLIENT, "media-job",
        uid(n));
      await m.host.ports.store.replace(CLIENT, "media-job",
        { ...cur.record, state: "rejected", result: ref,
          actualCost: 57_181 }, cur.version);
    }
    const third: any = await m.meter.mayAttempt({ client: CLIENT,
      piece: uid(1), step: STEP, callEstimate: 57_181 });
    expect(third).toMatchObject({ ok: false, code: "third-attempt" });
    expect(s.seen).toHaveLength(0);
  });
});
