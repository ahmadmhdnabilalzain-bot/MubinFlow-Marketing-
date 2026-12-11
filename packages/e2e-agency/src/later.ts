// The stages after the documents: post-production, the client's
// approval of the post, publishing and the first report. They use
// the host's own services (the worker service's tick, the queue, the
// action worker); where a part is missing the stage says so and
// carries on with a stand-in named as one.
import {
  marketingRecordAct, marketingWorker,
} from "@payroll/marketing/marketing";
import { createService, memoryRecords, pilotHost }
  from "@payroll/marketing-worker-service";
import { submission } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { CLIENT, PERIOD } from "./client";
import { recordedDocument } from "./recorded";
import { marketingPieceIdOf } from "@payroll/marketing/marketing";
import type { Ctx } from "./chain";

/** A small valid JPEG's bytes: the stand-in of an exported picture. */
const JPEG = Uint8Array.from(Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/"
  + "2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJ"
  + "DRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAA"
  + "D8A0n//2Q==", "base64"));

/** The export of the picture as the finishing engine would record it,
 * made by hand because the pilot's host has no finishing engine. */
export async function standInExport(c: Ctx, key = "nuq-202612-001") {
  const put = await c.p.ports.files.put(CLIENT, { purpose: "media",
    bytes: JPEG, extension: "jpg" });
  if (!put.ok) return { ok: false as const, message: put.message };
  const w = await marketingRecordAct(c.p.ports.store, { client: CLIENT,
    piece: marketingPieceIdOf(CLIENT, key, "slot"),
    pass: "picture-export", n: 1, act: "export-picture",
    engine: "draft", device: "stand-in", machineMs: 1, file: put.ref,
    profile: "instagram.feed-image", outcome: "done",
    at: new Date().toISOString() });
  return w.ok ? { ok: true as const, file: put.ref }
    : { ok: false as const, message: w.message };
}

/** One tick of the host's own service: it makes the post of a signed
 * piece and runs the action worker for what is due. */
export async function tick(c: Ctx, records = memoryRecords()) {
  const s = createService({ host: pilotHost(c.p), records });
  return s.tick();
}

export const worker = (c: Ctx) => marketingWorker({ ...c.p.ports },
  c.p.host.capabilities.worker);

export async function list(c: Ctx, what: "post" | "action" | "release") {
  const l = await c.p.ports.store.list(CLIENT, what as never);
  return l.ok ? l.records.map((r) => r.record as Record<string, any>)
    : [];
}

/** The platform's daily limit, which the pilot's host leaves unknown
 * (its demonstration capabilities carry no quota): set by hand. */
export async function standInQuota(c: Ctx, platform = "instagram") {
  const l = await c.p.ports.store.list(CLIENT, "capability");
  if (!l.ok) return 0;
  let n = 0;
  for (const r of l.records) {
    if (r.record.platform !== platform) continue;
    const w = await c.p.ports.store.replace(CLIENT, "capability", {
      ...r.record, quota: { amount: 25, per: "day", heldBy: "account" } },
    r.version);
    if (w.ok) n += 1;
  }
  return n;
}

/** The weekly publishing log, which nothing starts: put by hand so
 * the reports that need it can start. */
export async function standInPublishingLog(c: Ctx) {
  const s = submission("publishing-log", 1, "draft", CLIENT, true);
  const doc = recordedDocument(s.document as never);
  const w = await c.p.ports.store.create(CLIENT, "document", {
    client: CLIENT, period: PERIOD, key: "nuq-202612-001",
    body: doc.body, envelope: doc.envelope } as never);
  return w.ok ? { ok: true as const } : { ok: false as const,
    message: w.message };
}

/** Each id the run shows, with one line naming what it stands for. The
 * test fails if an id shown is missing here, or one here is not shown. */
export const STANDINS: Record<string, string> = {
  "E2E-01": "picture export acts, written by hand (standInExport)",
  "E2E-02": "publishing log, put in by hand (standInPublishingLog)",
  "E2E-03": "platform daily limit, set by hand (standInQuota)",
  "E2E-04": "post words and Arabic mark as the host makes them",
  "E2E-05": "Arabic review by recorded agents; panel called on its own",
  "E2E-06": "platform figures of the demonstration connector",
  "E2E-07": "report actions as the worker takes them",
  "E2E-08": "site on a named host in place of 127.0.0.1",
  "E2E-09": "trend watch and rival study jobs as joined today",
  "E2E-10": "recorded answers, contract samples relabelled",
};
