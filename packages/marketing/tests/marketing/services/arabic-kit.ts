// What the Arabic check tests share: a client with one piece, its
// texts, a released sheet, a review, a file and its analysis, and
// Media and Viewer that count what they are given.
import { readFileSync } from "node:fs";
import { marketingArabic, marketingFixture } from "../../../src/marketing";
import { fileCited } from "./inputs-kit";
import { fx, rig, uid, type Rig } from "./kit";

export const SCRIPT = "اشتر القهوة الطازجة اليوم من رمال";
export const HASH = "a".repeat(64);
export const HASH2 = "b".repeat(64);
export const MASTER = "assets/demo-bakery/clip-master.mp4";
const PIECE = uid(1);
const ASSET = uid(2);

function sheetBody() {
  const url = new URL("../../../../contract/tests/fixtures/marketing/"
    + "arabic-brand-sheet.json", import.meta.url);
  const raw = JSON.parse(readFileSync(url, "utf8"),
    (_k, v) => v && Array.isArray(v.$lines) ? v.$lines.join(" ") : v);
  raw.body.namesAndTerms = [{ ...raw.body.namesAndTerms[0],
    arabicForm: "رمال" }];
  return raw;
}

export type Setup = Awaited<ReturnType<typeof arabicRig>>;

/** A rig with the facts of a piece stored; `more` turns each off. */
export async function arabicRig(o: {
  script?: string | null; onScreen?: string[]; sheet?: boolean;
  review?: object | null; file?: boolean; transcript?: string | null;
  viewer?: object | null; arabicCheck?: boolean; settings?: object;
} = {}) {
  const r = await rig(o.settings ?? {});
  const { store } = r.host.ports;
  const c = r.client;
  const must = async (p: Promise<any>) => {
    const x = await p;
    if (!x.ok) throw new Error(`${x.code}: ${x.message}`);
  };
  await must(store.create(c, "piece-texts", { client: c, piece: PIECE,
    version: 1, onScreenData: o.onScreen ?? [],
    ...(o.script === null ? {} : { speechScriptData: o.script ?? SCRIPT }),
    at: "2026-12-06T09:00:00Z" }));
  if (o.sheet !== false) {
    const s = sheetBody();
    const rec = { client: c, envelope: { ...s.envelope, client: c },
      body: s.body };
    await fileCited(store, c, rec);
    await must(store.create(c, "document", rec));
  }
  if (o.review !== null) {
    await must(store.create(c, "arabic-review", { id: uid(3), client: c,
      subject: { piece: PIECE }, author: "copywriter",
      reviewer: "arabic-editor", verdict: "passed", findings: [],
      textsVersion: 1,
      at: "2026-12-06T09:00:00Z", ...o.review }));
  }
  if (o.file !== false) await file(r, HASH);
  if (o.arabicCheck === false) {
    const g = await store.get(c, "settings", c);
    if (g.ok) await store.replace(c, "settings",
      { ...g.record, arabicCheck: false }, g.version);
  }
  const seen: unknown[][] = [];
  const analysis = (text: string | null, viewer: object | null) => {
    const a = fx("analysis", c, { id: uid(5), file: MASTER,
      analysedAt: "2026-12-06T11:00:00Z" });
    a.parts.transcript = text === null ? { status: "missing", why: "none" }
      : { status: "present", lines: [{ startMs: 0, endMs: 2000,
        speaker: "s1", textData: text, confidence: 0.9 }] };
    const v = a.parts.viewerReport;
    a.parts.viewerReport = viewer === null ? { status: "missing",
      why: "none" } : { status: "present", report: { ...v.report,
      file: MASTER, answers: v.report.answers.map((x: any) =>
        x.question === "names-and-prices-said" ? { ...x, ...viewer } : x) } };
    return a;
  };
  const text = o.transcript === undefined ? SCRIPT : o.transcript;
  const media = { analyse: async (...a: unknown[]) => {
    seen.push(a); return { ok: true, analysis: analysis(text,
      o.viewer === undefined ? {} : o.viewer) };
  } };
  const viewer = { listen: async (...a: unknown[]) => {
    seen.push(a); return { ok: false, code: "not-connected", message: "" };
  }, watch: async () => ({ ok: false, code: "not-connected", message: "" }) };
  const ports = { ...r.ports, media, viewer } as any;
  const make = () => marketingArabic(ports, r.settings);
  return { ...r, piece: PIECE, seen, ports, make, check: make() };
}

/** Stores a signed-off asset of the piece, with the hash of its file. */
export async function file(r: Rig, hash: string, n = 2) {
  const c = r.client;
  const asset = { ...marketingFixture("media-asset"), client: c,
    id: uid(n), piece: PIECE, master: MASTER, hash,
    signOff: { by: "creative-director", at: `2026-12-06T09:3${n}:00Z` } };
  const a = await r.host.ports.store.create(c, "media-asset", asset);
  if (!a.ok) throw new Error(a.message);
  return a;
}
