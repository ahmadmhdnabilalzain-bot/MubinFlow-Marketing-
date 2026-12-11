// The ElevenLabs functions that are not one sheet, each reached through
// the router's own checks (`route-guard.ts`): the price table's age, the
// client's leave setting, the key from Secrets, and an estimate held
// to the caller's cap before anything is sent. Long text, voice
// settings and pronunciation dictionaries ride on `speakLong`; the
// voice isolator, the voice changer and dubbing take a recording from
// Files by reference. Prices are by table (`eleven-prices.ts`).
import {
  marketingOk, marketingRefuse, type MarketingFiles,
} from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { changeVoice, isolateVoice, type ChangeArgs } from "./eleven-convert";
import { addDubLanguage, createDub, dubEstimate, fetchDubFile, pollDub }
  from "./eleven-dub";
import { checkSpeak } from "./eleven-speak";
import { speakLong, type LongArgs } from "./eleven-long";
import { addRules, createDictionary, type Rule } from "./eleven-pron";
import { ELEVEN_MORE_PRICES } from "./eleven-prices";
import { ELEVEN_PRICES } from "./prices-eleven";
import { priceOf } from "./prices";
import { routeGuard, withinCap } from "./route-guard";
import { callContext } from "./route-context";
import { storeRouted } from "./route-store";
import type { Failure, GeneratingMediaOptions } from "./types";

const MIME: Record<string, string> = { mp3: "audio/mpeg", wav: "audio/wav",
  m4a: "audio/mp4", ogg: "audio/ogg", flac: "audio/flac",
  mp4: "video/mp4", mov: "video/quicktime" };

const failed = (f: Failure) => ({ ...f });
const bad = (m: string) => failed(refuse(m));

/** A recording in Files, by reference, and how long it is. */
export type RecordingRef = { ref: string; seconds: number };

async function recording(f: MarketingFiles, client: string,
  r: RecordingRef) {
  const ext = r.ref.split(".").pop() ?? "";
  const mime = MIME[ext];
  if (!mime) return marketingRefuse("invalid-input" as const,
    "a recording is mp3, wav, m4a, ogg, flac, mp4 or mov");
  const got = await f.read(client, r.ref);
  if (!got.ok) return marketingRefuse(got.code === "client-mismatch"
    ? "client-mismatch" as const : "not-found" as const, got.message);
  return marketingOk({ bytes: got.bytes, mime,
    filename: `recording.${ext}`, seconds: r.seconds });
}

const minutes = (s: number) => Math.ceil(s / 60);

/** The ElevenLabs tools, bound to the host's options. */
export function elevenTools(o: GeneratingMediaOptions) {
  const run = async <T extends { ok: true }>(client: string, tool: string,
    estimate: number, maxCost: number | undefined,
    call: (c: ReturnType<typeof callContext>) => Promise<T | Failure>) => {
    const g = await routeGuard(o, client, "elevenlabs", ELEVEN_PRICES);
    if (!g.ok) return g;
    const over = withinCap(estimate, maxCost);
    if (over) return over;
    const out = await call(callContext(o, client, g.key));
    return { g, out, tool };
  };
  return {
    /** Long text said in parts, with voice settings and dictionaries. */
    async speak(client: string, a: LongArgs, maxCost?: number) {
      const probe = checkSpeak({ ...a, text: "x" });
      if (probe) return failed(probe);
      const est = priceOf(ELEVEN_PRICES, a.model, a.text.length);
      const r = await run(client, "speak", est, maxCost,
        (c) => speakLong(c, a));
      if (!("out" in r)) return r;
      if (!r.out.ok) return failed(r.out);
      const s = r.out;
      return storeRouted(o, client, { tool: "speak", provider:
        "elevenlabs", model: a.model, bytes: s.bytes, cost: s.cost,
        extension: s.extension, readAt: ELEVEN_PRICES.readAt,
        at: r.g.at, units: `${s.characters} characters, ${s.parts} parts` });
    },
    /** A pronunciation dictionary, or rules added to one. Free of
     * charge on the pages read; the client's words still leave. */
    async pronounce(client: string, a: { name: string; rules: Rule[];
      add?: string }) {
      const g = await routeGuard(o, client, "elevenlabs", ELEVEN_PRICES,
        { free: true });
      if (!g.ok) return g;
      const c = callContext(o, client, g.key);
      const d = a.add ? await addRules(c, a.add, a.rules)
        : await createDictionary(c, a.name, a.rules);
      return d.ok ? marketingOk({ dictionary: d }) : failed(d);
    },
    /** Clean dialogue from a recording. */
    async isolate(client: string, a: RecordingRef, maxCost?: number) {
      const rec = await recording(o.files, client, a);
      if (!rec.ok) return rec;
      const est = priceOf(ELEVEN_MORE_PRICES, "voice_isolation",
        minutes(a.seconds));
      const r = await run(client, "isolate", est, maxCost,
        (c) => isolateVoice(c, rec));
      if (!("out" in r)) return r;
      if (!r.out.ok) return failed(r.out);
      return storeRouted(o, client, { tool: "isolate", provider:
        "elevenlabs", model: "voice_isolation", bytes: r.out.bytes,
        cost: r.out.cost, extension: "mp3", at: r.g.at,
        readAt: ELEVEN_MORE_PRICES.readAt,
        units: `${minutes(a.seconds)} minutes` });
    },
    /** A recording said again in another voice. */
    async change(client: string, a: RecordingRef, v: ChangeArgs,
      maxCost?: number) {
      const rec = await recording(o.files, client, a);
      if (!rec.ok) return rec;
      const est = priceOf(ELEVEN_MORE_PRICES, "voice_changer",
        minutes(a.seconds));
      const r = await run(client, "change", est, maxCost,
        (c) => changeVoice(c, rec, v));
      if (!("out" in r)) return r;
      if (!r.out.ok) return failed(r.out);
      return storeRouted(o, client, { tool: "change", provider:
        "elevenlabs", model: v.model, bytes: r.out.bytes,
        cost: r.out.cost, extension: v.format.extension, at: r.g.at,
        readAt: ELEVEN_MORE_PRICES.readAt,
        units: `${minutes(a.seconds)} minutes` });
    },
    dub: (client: string, a: DubJob, maxCost?: number) =>
      dubbed(o, client, a, maxCost),
    /** What a dub of `languages` languages is estimated to cost. */
    dubEstimate,
  };
}

export type DubJob = RecordingRef & { languages: string[];
  model?: "dubbing_v1" | "dubbing_v2"; sourceLanguage?: string;
  keyterms?: string[]; cloningStrength?: number };

async function dubbed(o: GeneratingMediaOptions, client: string,
  a: DubJob, maxCost?: number) {
  if (a.languages.length === 0) return bad("a dub names a language");
  const model = a.model ?? "dubbing_v2";
  const est = dubEstimate(model, a.seconds, a.languages.length);
  const rec = await recording(o.files, client, a);
  if (!rec.ok) return rec;
  const g = await routeGuard(o, client, "elevenlabs", ELEVEN_MORE_PRICES);
  if (!g.ok) return g;
  const over = withinCap(est, maxCost);
  if (over) return over;
  const c = callContext(o, client, g.key);
  const p = await createDub(c, { source: rec, seconds: a.seconds, model,
    ...(a.sourceLanguage ? { sourceLanguage: a.sourceLanguage } : {}),
    ...(a.keyterms ? { keyterms: a.keyterms } : {}) });
  if (!p.ok) return failed(p);
  const made: unknown[] = [];
  const each = dubEstimate(model, a.seconds, 1);
  for (const lang of a.languages) {
    const t = await addDubLanguage(c, p.projectId, lang,
      a.cloningStrength);
    if (!t.ok) return failed(t);
    const done = await pollDub(c, p.projectId, t.languageId);
    if (!done.ok) return failed(done);
    const file = done.audioUrl ? await fetchDubFile(c, done.audioUrl, each)
      : failed(refuse("elevenlabs gave no dubbed audio"));
    if (!file.ok) return file;
    made.push(await storeRouted(o, client, { tool: "dub", provider:
      "elevenlabs", model, bytes: file.bytes, cost: each,
      extension: "wav", at: g.at, readAt: ELEVEN_MORE_PRICES.readAt,
      units: `${minutes(a.seconds)} minutes into ${lang}` }));
  }
  return marketingOk({ projectId: p.projectId, made });
}
