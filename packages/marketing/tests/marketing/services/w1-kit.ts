// The documents one video slot and one picture slot need, as a client
// that has approved its plan would hold them, and a walk that takes
// only the steps of the slots' own documents.
import { fileAll } from "./inputs-kit";
import {
  MARKETING_ARTIFACTS, MARKETING_LIFECYCLE, MARKETING_PIECE_DOCUMENTS,
} from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { loadFixture } from "../../../../contract/tests/marketing-fixture";
import {
  MARKETING_VIEWER_HOLD, type MarketingTask,
} from "@payroll/contract";
import {
marketingFlagger, marketingOrchestrator, marketingScriptedClassifier, type
  MarketingOrchestratorOptions,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { fakeMedia, fakeViewer, type FakeViewerOptions }
  from "../media-fake";
import {
  CLIENT, DATE, PERIOD, m2aRig, scriptOf, submission, type M2aRig,
} from "./m2a-kit";

export const VIDEO_KEY = "rim-202612-001";
export const PICTURE_KEY = "rim-202612-002";
export const PIECE_IDS: readonly string[] = [...new Set(
  Object.values(MARKETING_PIECE_DOCUMENTS).flat())];

type Row = Record<string, any>;

/** The calendar fixture, cut to a video slot (English and Arabic) and a
 * picture slot (English). */
export function calendarBody(made: readonly [string, string] =
  ["studio", "studio"]): Row {
  const b = (loadFixture("content-calendar") as { body: Row }).body;
  const cut = (k: string, f: (r: Row, i: number) => Row) =>
    [0, 1].map((i) => f({ ...(b[k][i] as Row) }, i));
  const ids = ["rim_202612_001", "rim_202612_002"];
  const set = (k: string, f: (r: Row, i: number) => Row) =>
    cut(k, (r, i) => f({ ...r, id: ids[i] }, i));
  return { ...b,
    calendarHeader: { ...b["calendarHeader"], month: "2026-12" },
    postSlots: set("postSlots", (r) => r),
    postContent: set("postContent", (r, i) => ({ ...r,
      contentType: i === 0 ? "reel" : "static", made: made[i] })),
    postMessage: set("postMessage", (r, i) => ({ ...r,
      language: i === 0 ? "both" : "en" })),
    postAttentionCase: set("postAttentionCase", (r) => r),
    postAssetsAndApprovals: set("postAssetsAndApprovals", (r) => r) };
}

const signOffOf = (artifact: string) => {
  const by = MARKETING_ARTIFACTS.find((a) => a.id === artifact)?.signOff;
  return by ? { signOff: { by, date: DATE } } : {};
};

/** The period and key a stored document carries, by its cadence. */
function identityOf(artifact: string, key?: string) {
  const c = (MARKETING_LIFECYCLE as Record<string, { cadence: string }>)
    [artifact]?.cadence;
  return { ...(c === "once" ? {} : { period: PERIOD }),
    ...(key !== undefined ? { key } : {}) };
}

/** Stores a document as the Store would hold it, with its key. */
export async function put(r: M2aRig, artifact: string, status: string,
  more: Row = {}, key?: string, version = 1) {
  const rec = recordOf(artifact, status, more, key, version);
  await fileAll(r.ports.store, CLIENT, [rec], (x) => write(r, x), true);
}

function recordOf(artifact: string, status: string, more: Row = {},
  key?: string, version = 1) {
  const s = submission(artifact, version, "draft", CLIENT, true);
  return { client: CLIENT, body: more["body"] ?? s.document.body,
    ...identityOf(artifact, key),
    envelope: { ...s.document.envelope, status, ...signOffOf(artifact),
      ...more["envelope"] } };
}

async function write(r: M2aRig, rec: ReturnType<typeof recordOf>) {
  const w = await r.ports.store.create(CLIENT, "document", rec);
  if (!w.ok) throw new Error(`${rec.envelope.artifact}: ${w.message}`);
}

/** What a client that has approved its plan holds before the pieces:
 * strategy, pillars, research, brand rules, the Arabic sheet, the
 * client-approved recommendation, a request,
 * a creative direction and the released calendar. */
export async function planned(r: M2aRig, body: Row = calendarBody(),
  without: readonly string[] = []) {
  const sw = await r.ports.store.get(CLIENT, "switch", CLIENT);
  if (!sw.ok) throw new Error(sw.message);
  await r.ports.store.replace(CLIENT, "switch", { ...sw.record,
    planApproved: true, pauses: [], level: 1, review: "on" }, sw.version);
  const all = ["marketing-strategy", "content-pillars", "research-dossier",
    "brand-guidelines", "arabic-brand-sheet"];
  const has = (a: string) => !without.includes(a);
  await fileAll(r.ports.store, CLIENT, all.filter(has).map((a) =>
    recordOf(a, "signed-off")), (rec) => write(r, rec), true);
  if (has("agency-recommendation")) {
    await put(r, "agency-recommendation", "signed-off", { envelope: {
      clientApproval: { name: "Faisal", role: "Owner", date: DATE,
        proof: "Tier chosen: standard." } } });
  }
  if (has("work-request")) await put(r, "work-request", "draft", {}, "r1");
  if (has("creative-direction")) {
    await put(r, "creative-direction", "signed-off");
  }
  await put(r, "content-calendar", "released", { body, envelope: {
    release: { by: "Faisal", date: DATE, level: 1 },
    clientApproval: { name: "Faisal", role: "Owner", date: DATE,
      proof: "App" } } });
}

/** Takes only the steps of the documents of one piece. */
export const onlyPieces = (steps: readonly MarketingStep[]) =>
  steps.filter((s) => PIECE_IDS.includes(s.artifact));

/** A version of the content calendar of the period. */
export const putVersion = (r: M2aRig, version: number, status: string,
  more: Row) => put(r, "content-calendar", status, more, undefined, version);

type Host = { call: (name: string, input: any) => Promise<any> };

/** A design deliverable whose limits carry the given words. */
function withLimits(input: any, words: string) {
  const b = input.document.body;
  return { ...input, document: { ...input.document, body: { ...b,
    summary: { ...b.summary, limits: words } } } };
}

/** The video deliverable as a real maker sends it: the final is rendered
 * through `media_render` first, the file's hash is cited, and each
 * question the viewer did not answer is carried as a hold for the client. */
async function citing(host: Host, key: string, input: any) {
  const made = await host.call("media_render", { piece: key,
    route: "scene", source: "<html>seek</html>", mode: "final" });
  if (!made.ok) throw new Error(`render: ${made.message}`);
  const h = MARKETING_VIEWER_HOLD;
  const body = input.document.body;
  const said = made.output.checks.answers as { question: string;
    result: string }[];
  const held = (made.output.checks.heldForClient as string[]).map((q) => ({
    question: q, result: said.find((a) => a.question === q)?.result }));
  return { ...input, document: { ...input.document, body: { ...body,
    files: body.files.map((f: object) => ({ ...f,
      fileHash: made.output.fileHash })),
    stillToConfirm: [...(body.stillToConfirm ?? []), ...held.map((a) => ({
      item: (a.result === "answered" ? h.foundPrefix : h.itemPrefix)
        + a.question, heldFor: h.heldFor,
      who: h.who }))] } } };
}

/** The rig of `m2aRig`, with a fake renderer and a viewer that cannot
 * hear wired in, and a designer that renders before it submits. */
export async function w1Rig(viewer: FakeViewerOptions = { deaf: true },
  o: MarketingOrchestratorOptions = {}, cite = true,
  designLimits = "") {
  const r = await m2aRig({ script: (t: MarketingTask) => scriptOf(t) });
  const m = fakeMedia(r.ports.files);
  const ports = { ...r.ports, media: m.media, viewer: fakeViewer(viewer) };
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const base = marketingToolHost(ports, flagger, {});
  type Run = Parameters<typeof base.forRun>[0];
  const tools = { ...base, forRun: (run: Run) => {
    const host = base.forRun(run) as unknown as Host;
    const wrapped: Host = { call: async (name, input) => {
      const mine = cite && name === "artifact_submit"
        && run.step.artifact === "video-deliverable"
        && run.step.key !== undefined;
      const design = designLimits !== "" && name === "artifact_submit"
        && run.step.artifact === "design-deliverable";
      return host.call(name, mine ? await citing(host, run.step.key
        ?? "", input) : design ? withLimits(input, designLimits) : input);
    } };
    return Object.assign(Object.create(host as object), wrapped);
  } } as typeof base;
  const make = (more: MarketingOrchestratorOptions = {}) =>
    marketingOrchestrator(ports, { run: r.host.capabilities.run, tools,
      meter: r.meter }, { ...o, ...more });
  return { ...r, ports, tools, make, media: m };
}
export type W1Rig = Awaited<ReturnType<typeof w1Rig>>;
