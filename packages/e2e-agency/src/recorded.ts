// The model's answers, recorded: one fixture set per agent step. The
// bodies of the documents are the contract's sample documents relabelled
// for the invented client, with the client's own calendar, post and
// Arabic put over them. No model is called.
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { scripted } from "../../pilot/tests/kit";
import { CLIENT, NAME_EN, PERIOD, POST } from "./client";

/** What the sample documents call people and firms, and what this
 * client's documents call them. */
const RELABEL: [RegExp, string][] = [
  [/Rimal Roastery \(fictional\)/g, NAME_EN],
  [/Sahaab Skin Clinic \(fictional\)/g, NAME_EN],
  [/Daleel Home Care \(fictional\)/g, NAME_EN],
  [/Rimal Roastery/g, NAME_EN], [/Sahaab Skin Clinic/g, NAME_EN],
  [/Daleel Home Care/g, NAME_EN], [/Rimal/g, "Nuqta"],
  [/Sahaab/g, "Nuqta"], [/Daleel/g, "Nuqta"], [/\brim_/g, "nuq_"],
  [/\b(Layla|Faisal|Khalid)\b/g, "Hessa"],
];

type Doc = { envelope: Record<string, any>; body: any };
type Input = { document?: Doc } & Record<string, unknown>;

export function relabel<T>(v: T): T {
  let s = JSON.stringify(v);
  for (const [from, to] of RELABEL) s = s.replace(from, to);
  return JSON.parse(s) as T;
}

const SLOTS = ["nuq_202612_001", "nuq_202612_002"];

/** The client's own calendar: two Instagram slots in the period. */
function calendar(body: any) {
  const cut = (k: string, f: (r: any, i: number) => any) =>
    [0, 1].map((i) => f({ ...body[k][i], id: SLOTS[i] }, i));
  return { ...body,
    calendarHeader: { ...body.calendarHeader, month: "2026-12" },
    postSlots: cut("postSlots", (r, i) => ({ ...r, platform: "instagram",
      slot: `2026-12-11 ${i === 0 ? "12:30" : "14:30"}` })),
    postContent: cut("postContent", (r, i) => ({ ...r,
      contentType: i === 0 ? "static" : "carousel",
      made: "generated" })),
    postMessage: cut("postMessage", (r, i) => ({ ...r,
      hook: i === 0 ? POST.hookEn : POST.hookAr,
      language: i === 0 ? "both" : "ar" })),
    postAttentionCase: cut("postAttentionCase", (r, i) => ({ ...r,
      case: { ...r.case, hook: i === 0 ? { en: POST.hookEn,
        ar: POST.hookAr } : { ar: POST.hookAr } } })),
    postAssetsAndApprovals: cut("postAssetsAndApprovals", (r) => r) };
}

/** Puts the client's Arabic over the Arabic of a sample line. */
function arabic(text: string, i: number): string {
  return /[؀-ۿ]/.test(text)
    ? [POST.hookAr, POST.bodyAr, POST.ctaAr][i % 3]! : text;
}

/** Every Arabic string of a body becomes this client's Arabic. */
function arabise(v: unknown, n = { i: 0 }): unknown {
  if (typeof v === "string") return /[؀-ۿ]/.test(v)
    ? arabic(v, n.i++) : v;
  if (Array.isArray(v)) return v.map((x) => arabise(x, n));
  if (v && typeof v === "object") return Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, arabise(x, n)]));
  return v;
}

const PIECE_ARABIC = new Set(["copy-deliverable", "design-deliverable",
  "creative-brief"]);

const line = (words: string, from: any, gloss?: string) => ({ ...from,
  words, count: words.length, limit: Math.max(from?.limit ?? 0,
    words.length), ...(gloss === undefined ? {} : { gloss }) });

/** The copy of a post: one block in each language, the client's own. */
function copyAssets(assets: any[]) {
  const en = assets.find((a) => a.language === "en") ?? assets[0];
  const ar = assets.find((a) => a.language === "ar") ?? en;
  // a post, not the fixture's search ad: its place says which gates read it
  const block = (b: any, lang: "en" | "ar") => ({ ...b, language: lang,
    placement: "Instagram feed post.",
    headline: [line(lang === "en" ? POST.hookEn : POST.hookAr,
      b.headline[0], lang === "ar" ? POST.hookEn : undefined)],
    body: [line(lang === "en" ? `${POST.bodyEn} ${POST.ctaEn}`
      : `${POST.bodyAr} ${POST.ctaAr}`, b.body[0],
    lang === "ar" ? `${POST.bodyEn} ${POST.ctaEn}` : undefined)] });
  return [block(en, "en"), block(ar, "ar")];
}

/** The plan of a post's picture: a picture designed for one ratio,
 * generated, which is what the calendar said of the piece: its routes
 * and steps are the sample's generated ones, not a designer's. */
function picturePlan(body: any) {
  const { routes, steps } = (loadFixture("production-plan") as
    { body: any }).body;
  return { ...body, routes, steps, piece: { ...body.piece,
    kind: "picture", declares: ["piece-is-generated"],
    ratios: ["1:1"] } };
}

/** The recorded body of a document, for the client. */
export function recordedDocument(d: Doc): Doc {
  const a = d.envelope["artifact"] as string;
  const r = relabel(d);
  r.envelope["client"] = CLIENT;
  if (a === "content-calendar") r.body = calendar(r.body);
  if (PIECE_ARABIC.has(a)) r.body = arabise(r.body);
  if (a === "production-plan") r.body = picturePlan(r.body);
  if (a === "copy-deliverable") {
    // the search-ad ids are renamed wherever the document cites them
    r.body = JSON.parse(JSON.stringify(r.body).replaceAll("_rsa_", "_post_"));
    r.body.assets = copyAssets(r.body.assets);
  }
  return r;
}

/** A call the recorded model makes besides its script, to see what a
 * tool answers; the answer is kept, never acted on. */
export type Probe = { id: string; after?: boolean;
  when: (t: MarketingTask) => boolean; tool: string;
  /** The call's input, or a function that makes it when called. */
  input: unknown | (() => Promise<unknown>) };
export type Probed = { id: string; task: string; text: string };

type Door = { dispatch: (n: string, x: unknown) => Promise<{
  text: string }> };

/** The recorded model of a step. */
export function recordedSession(probes: Probe[] = [],
  heard: Probed[] = [], seen: MarketingTask[] = []):
  (t: MarketingTask) => ModelSession {
  const base = scripted(seen);
  const done = new Set<string>();
  return (t) => ({ run: async (r) => {
    const door = r as unknown as Door;
    const ask = async (after: boolean) => {
      for (const p of probes) {
        if (done.has(p.id) || !p.when(t) || !!p.after !== after) continue;
        done.add(p.id);
        const input = typeof p.input === "function"
          ? await (p.input as () => Promise<unknown>)() : p.input;
        const a = await door.dispatch(p.tool, input);
        heard.push({ id: p.id, task: t.id, text: a.text });
      }
    };
    await ask(false);
    const ended = await base(t).run(Object.assign(Object.create(r as object), {
      dispatch: (name: string, input: unknown) => {
        const i = input as Input;
        const out = name === "artifact_submit" && i.document
          ? { ...i, document: recordedDocument(i.document) } : input;
        return door.dispatch(name, out);
      } }));
    await ask(true);
    return ended;
  } });
}
