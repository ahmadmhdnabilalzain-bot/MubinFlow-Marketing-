// Dubbing, as three calls: create (a project, then a language to dub
// into), poll, and fetch. Read on 2026-12-10 from https://elevenlabs.io/
// docs/api-reference/dubbing/create-project.md (POST /v1/dubbing/
// project, multipart: `file` or `source_url`, `source_language`,
// `model_id` "dubbing_v1" or "dubbing_v2", default dubbing_v2,
// `keyterms`; answers `project_id`, `status` queued, preparing, ready
// or failed), /language-targets/create-language-target.md (POST
// /v1/dubbing/project/{id}/language, JSON `target_language`,
// `voice_settings.cloning_strength` 0 to 10; "billed per
// generation"), /language-targets/get-language-target.md (GET
// .../language/{language_id}: `status` queued, processing, completed,
// stale or failed; `outputs.lossless_audio` a signed FLAC URL valid at
// least an hour, `outputs.subtitles` a signed WebVTT URL) and
// /get-project.md. The older /v1/dubbing endpoints are marked
// deprecated on their page and are not used. A signed URL is fetched
// without the key, and only if it is https. The price is by the
// minute of source; creating a project "incurs a minimum charge of
// one language", so one language is the least an estimate shows.
import { charged, keyRefused, providerWords, refuse, unknownCharge }
  from "./answer";
import { asJson, elevenSend, type Part } from "./eleven-call";
import { ELEVEN_MORE_PRICES } from "./eleven-prices";
import { priceOf } from "./prices";
import type { CallContext, Failure, Meter } from "./types";

export type DubSource = { url: string } | { bytes: Uint8Array;
  filename: string; mime: string };
export type DubArgs = { source: DubSource; seconds: number;
  model?: "dubbing_v1" | "dubbing_v2"; sourceLanguage?: string;
  keyterms?: string[] };

/** The estimate for a dub into `languages` languages. */
export function dubEstimate(model: "dubbing_v1" | "dubbing_v2",
  seconds: number, languages: number): number {
  return priceOf(ELEVEN_MORE_PRICES, model,
    Math.ceil(seconds / 60) * Math.max(1, languages));
}

function terms(k: string[]): Failure | null {
  if (k.length > 1000) return refuse("at most 1000 key terms");
  const bad = k.find((t) => !t.trim() || t.length > 50
    || t.trim().split(/\s+/).length > 5 || /[<>{}[\]\\]/.test(t));
  return bad === undefined ? null : refuse(`key term "${bad}": at most `
    + "50 characters and 5 words, none of < > { } [ ] \\");
}

/** Creates the project; nothing is dubbed until a language is added. */
export async function createDub(c: CallContext, a: DubArgs):
Promise<{ ok: true; projectId: string; status: string } | Failure> {
  if (!(a.seconds > 0)) return refuse("the source's length in seconds "
    + "is asked for: the price is by the minute");
  const bad = terms(a.keyterms ?? []);
  if (bad) return bad;
  const src: Part[] = "url" in a.source
    ? [{ name: "source_url", value: a.source.url }]
    : [{ name: "file", bytes: a.source.bytes, filename: a.source.filename,
      mime: a.source.mime }];
  if ("url" in a.source && !a.source.url.startsWith("https://")) {
    return refuse("a source url is https");
  }
  const form: Part[] = [...src, { name: "model_id",
    value: a.model ?? "dubbing_v2" },
  ...(a.sourceLanguage ? [{ name: "source_language",
    value: a.sourceLanguage }] : []),
  ...(a.keyterms ?? []).map((value) => ({ name: "keyterms", value }))];
  // the project is charged for one language as it is made
  const got = await elevenSend(c, { method: "POST", form,
    path: "/v1/dubbing/project", meter: { seconds: a.seconds,
      languages: 1, model: a.model ?? "dubbing_v2" } });
  if (!got.ok) return got;
  const j = asJson(got.res);
  if (!j.ok) return j;
  if (typeof j.json.project_id !== "string") return providerWords(
    "elevenlabs: the answer named no project");
  return { ok: true, projectId: j.json.project_id,
    status: String(j.json.status) };
}

export type Target = { ok: true; languageId: string; status: string;
  audioUrl?: string; subtitlesUrl?: string; error?: string };

function target(res: Parameters<typeof asJson>[0]): Target | Failure {
  const j = asJson(res);
  if (!j.ok) return j;
  const t = j.json;
  if (typeof t.language_id !== "string") return providerWords(
    "elevenlabs: the answer named no language target");
  return { ok: true, languageId: t.language_id, status: String(t.status),
    ...(t.outputs?.lossless_audio
      ? { audioUrl: t.outputs.lossless_audio } : {}),
    ...(t.outputs?.subtitles ? { subtitlesUrl: t.outputs.subtitles } : {}),
    ...(t.error?.error ? { error: String(t.error.error) } : {}) };
}

/** Adds a language to dub into: the call that is billed. */
export async function addDubLanguage(c: CallContext, projectId: string,
  language: string, cloningStrength?: number, meter?: Meter):
  Promise<Target | Failure> {
  if (!projectId || !language) return refuse("a language is added to a "
    + "project by its id");
  if (cloningStrength !== undefined && !(Number.isInteger(
    cloningStrength) && cloningStrength >= 0 && cloningStrength <= 10)) {
    return refuse("cloning strength is a whole number from 0 to 10");
  }
  const got = await elevenSend(c, { method: "POST",
    ...(meter ? { meter } : {}), json: {
    target_language: language, ...(cloningStrength === undefined ? {}
      : { voice_settings: { cloning_strength: cloningStrength } }) },
  path: `/v1/dubbing/project/${encodeURIComponent(projectId)}/language` });
  return got.ok ? target(got.res) : got;
}

/** Reads a language target once. */
export async function getDubLanguage(c: CallContext, projectId: string,
  languageId: string): Promise<Target | Failure> {
  const got = await elevenSend(c, { method: "GET", path: `/v1/dubbing/`
    + `project/${encodeURIComponent(projectId)}/language/${
      encodeURIComponent(languageId)}` });
  return got.ok ? target(got.res) : got;
}

/** Reads until the target is done, failed or stale, or `polls` run
 * out; waits `everyMs` between reads through the call's `sleep`. */
export async function pollDub(c: CallContext, projectId: string,
  languageId: string, polls = 60, everyMs = 10_000):
Promise<Target | Failure> {
  for (let i = 0; i < polls; i++) {
    const t = await getDubLanguage(c, projectId, languageId);
    if (!t.ok) return t;
    if (t.status === "completed") return t;
    if (t.status === "failed" || t.status === "stale") return providerWords(
      `elevenlabs dubbing ${t.status}${t.error ? `: ${t.error}` : ""}`);
    await c.sleep(everyMs);
  }
  return unknownCharge("elevenlabs: the dub was not done after "
    + `${polls} reads; it may still finish and is billed once added`);
}

/** Fetches a signed output URL; the key is not sent to it. */
export async function fetchDubFile(c: CallContext, url: string,
  cost = 0): Promise<{ ok: true; bytes: Uint8Array } | Failure> {
  if (!url.startsWith("https://")) return refuse("an output url is https");
  let res;
  try {
    res = await c.http({ method: "GET", url, headers: {} });
  } catch {
    return unknownCharge("elevenlabs: the dubbed file did not come");
  }
  if (res.status === 401 || res.status === 403) {
    return keyRefused("elevenlabs", "the signed link has run out");
  }
  if (res.status < 200 || res.status > 299 || res.body.length === 0) {
    return cost > 0 ? charged(`elevenlabs: the dubbed file came as HTTP ${
      res.status}`, cost, "by table") : providerWords(
      `elevenlabs: the dubbed file came as HTTP ${res.status}`);
  }
  return { ok: true, bytes: res.body };
}
