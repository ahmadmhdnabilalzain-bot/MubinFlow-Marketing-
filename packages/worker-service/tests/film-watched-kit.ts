// The real store, silence sweep and sender, with one service-made reel:
// released calendar, film and copy, and a final nobody has judged.
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import {
  MarketingAnalysis, MarketingViewerQuestionId,
} from "@payroll/contract";
import {
  marketingAnswerFilm, marketingPieceIdOf, marketingSilenceSweep,
  marketingStampShown, marketingWorker,
} from "@payroll/marketing/marketing";
import {
  document,
} from "../../marketing/tests/marketing/services/people-kit";
import { workerHost } from
  "../../marketing/tests/marketing/services/worker-kit";
import { job } from "../../marketing/tests/marketing/kit";
import { approvedPieces } from "../src/approved-job";
import { memoryRecords } from "../src/records";

export const KEY = "rim-202702-002";
const PERIOD = "2026-12-01-31d";
const SLOT = "2026-12-12 19:30";
export const DUE = "2026-12-12T15:30:00.000Z";
export const hashOf = (n: number) => String(n).repeat(64);
export const WHO = { userId: "operator-u1", name: "u1" };

/** The connected viewer answers every question, no problem. */
export function cleanAnalysis(client: string, file: string, id: string,
  at: string) {
  const off = { status: "missing", why: "not run" };
  const answers = MarketingViewerQuestionId.options.map((question) => ({
    question, result: "answered", problemFound: false, answerData: "fine",
    confidence: 0.99, range: { startMs: 0, endMs: 100 } }));
  const parts = Object.fromEntries(Object.keys(
    MarketingAnalysis.shape.parts.shape).map((k) => [k, off]));
  return { id, client, file, analysedAt: at, parts: { ...parts,
    viewerReport: { status: "present", report: { file, answers,
      model: "viewer-a", cost: 0, reportedAt: at } } } };
}

/** `set`: a story set of two films, hashes 1 and 2. */
export async function filmWorld(set = false) {
  const h = await workerHost();
  const { host, client, s } = h;
  const records = memoryRecords();
  const clock = host.test.clock;
  clock.set("2026-12-06T08:00:00.000Z");
  const put = async (name: string, more: object, key?: string,
    body?: object) => {
    const d: any = document(name, client, more);
    const w = await createCited(s, client,
      { ...d, period: PERIOD,
      ...(key ? { key } : {}), body: { ...d.body, ...body } } as never);
    if (!w.ok) throw new Error(`${name}: ${w.message}`);
  };
  const signed = { status: "released", clientApproval: {
    name: "Sam Owner", role: "founder", date: "2026-12-05",
    proof: "signed in" }, release: { by: "Sam Owner", date: "2026-12-05",
    level: 1 } };
  const cal: any = document("content-calendar", client);
  await put("content-calendar", signed, undefined, {
    postSlots: cal.body.postSlots.map((r: any) =>
      r.id === "rim_202702_002" ? { ...r, slot: SLOT } : r),
    postContent: cal.body.postContent.map((r: any) => set
      && r.id === "rim_202702_002" ? { ...r, contentType: "story-set" }
      : r) });
  const made: any = document("video-deliverable", client);
  const film = (v: number) => put("video-deliverable",
    { ...signed, version: v, signOff: { by: "creative-director",
      date: "2026-12-05" } }, KEY,
    { files: made.body.files.map((r: any, i: number) => ({ ...r,
      fileHash: hashOf(set ? v + Math.min(i, 1) : v),
      ...(set ? { fileName: r.fileName.replace("_ar_", "_en_")
        .replace("_vid_", `_story${i}_`) } : {}),
    })) });
  const final = async (v: number) => {
    const w = await s.create(client, "media-job", job(v, client, {
      piece: marketingPieceIdOf(client, KEY, "slot"),
      stepId: `render-final-${v}`, state: "succeeded",
      actualCost: 900000,
      result: `${client}/media/${hashOf(v).slice(0, 24)}.mp4` }));
    if (!w.ok) throw new Error(`job: ${w.message}`);
  };
  await film(1);
  const cp: any = document("copy-deliverable", client);
  const asset = cp.body.assets[0];
  await put("copy-deliverable", { ...signed, signOff: {
    by: "creative-director", date: "2026-12-05" } }, KEY, { assets: [
    { ...asset, language: "en", body: [{ ...asset.body[0],
      words: "Grind one step coarser." }] }, ...cp.body.assets.slice(1)],
  });
  await final(1);
  if (set) await final(2);
  const e = { host: { ports: host.ports }, records } as never;
  const post = () => approvedPieces(e, client, clock.peek(), []);
  const actions = async () => {
    const l = await s.list(client, "action", (a) =>
      a.payload.type === "post");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const open = async () => (await actions()).find((a) =>
    a.state !== "cancelled")!;
  const items = async (status = "open") => {
    const out: any[] = [];
    for (const { key } of await records.list("senior-queue",
      `${client}/film/`)) {
      const v = await records.get<any>("senior-queue", key);
      if (v.status === status) out.push(v);
    }
    return out;
  };
  /** The post's slot as an action stored earlier may spell it. */
  const spelt = async (id: string) => {
    const a = await open();
    const got: any = await s.get(client, "action", a.id);
    await s.replace(client, "action", { ...got.record,
      item: { type: "calendar-slot", id } } as never, got.version);
  };
  /** The client opens its screen and says nothing. */
  const shown = async () => {
    await marketingStampShown(s, client, [(await open()).id],
      clock.peek());
  };
  /** One pass of the service at `at`: post, silence, send. */
  let sender = h.worker;
  /** A new sender process over the same records. */
  const restart = () => { sender = marketingWorker(host.ports,
    host.capabilities.worker); };
  const pass = async (at: string) => {
    clock.set(at);
    await post();
    await marketingSilenceSweep(host.ports, client, clock.peek(),
      undefined);
    await sender.runClient({ client });
    await post();
  };
  const answer = async (verdict: "goes-on" | "not-good", words?: string,
    over: object = {}) => {
    const item = (await items())[0];
    return marketingAnswerFilm(host.ports, client, { action: item?.piece,
      version: item.version, file: item.file, verdict, by: WHO,
      ...(words ? { words } : {}), ...over });
  };
  const sent = async () => (await actions())
    .filter((a) => a.state === "done").length;
  const rows = async (c: "alarm" | "inbox" | "film-watch" | "document"
    | "action" | "post") => {
    const l = await s.list(client, c);
    return l.ok ? l.records.map((x) => x.record as any) : [];
  };
  const fileOf = (n: number) =>
    `${client}/media/${hashOf(n).slice(0, 24)}.mp4`;
  const cleanReport = async (n: number) => {
    const w = await s.create(client, "analysis", cleanAnalysis(client,
      fileOf(n), job(n + 700).id, clock.peek()));
    if (!w.ok) throw new Error(`analysis: ${w.message}`);
  };
  /** The next version of the film, rendered and released. */
  const remake = async (v: number) => { await film(v); await final(v); };
  /** What the client's owner was told. */
  const told = async () => {
    const sw: any = await s.get(client, "switch", client);
    const l: any = await host.ports.notify.list(client, { kind: "user",
      userId: sw.record.changedBy.userId, role: "client-owner" });
    return l.items as { refersTo: string[] }[];
  };
  return { fileOf, cleanReport, told, restart, rows, remake, h, host,
    client, s, records, clock, post, pass, open, actions, items, shown,
    answer, sent, film, final, spelt };
}
