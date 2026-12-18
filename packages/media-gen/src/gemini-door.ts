// LEDGER 4mn: Gemini never touches Arabic. The one door every Gemini or
// Google call of this package goes through. It refuses, before any
// request leaves, a body that holds Arabic letters or an Arabic
// language code, and an audio or video task that asks for Arabic
// output. A refusal is a thrown error: no fallback. The twin is
// tools/lib/gemini-door.mjs; tools/lib/no-gemini-arabic.mjs holds every
// call site to the door (doorProblems).
import { hasArabicScript, isArabicCode } from "./arabic-guard";
import type { Http, HttpRequest, HttpResponse } from "./types";

const LANG_KEY = new RegExp("^(lang|language|languageCode|language_code"
  + "|locale|hl|\\w*Language|\\w*_language)$", "i");
const MEDIA_TASK = /veo|tts|lyria|audio|(^|[-/:._])live([-/:._]|$)/i;
const MEDIA_OUT = /^(audio|video)$/i;
const ASKS = /\b(arabic|emirati|khaleeji|gulf|ar-[A-Za-z]{2})\b/gi;
const NEGATED = /\b(no|not|never|without|avoid|nor|none)\b[^.\n]{0,25}$/i;
const SCRIPT = "no Arabic script goes to a Google model (LEDGER 4mn)";

type Visit = (s: string, key: string | undefined) => void;

function walk(v: unknown, visit: Visit, key?: string): void {
  if (typeof v === "string") visit(v, key);
  else if (Array.isArray(v)) v.forEach((x) => walk(x, visit, key));
  else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      visit(k, undefined);
      walk(x, visit, k);
    }
  }
}

/** What the request asks to be made: the modalities, or the type of
 * the response format. Input parts are not looked at. */
function outputs(json: unknown): string[] {
  const out: string[] = [];
  const take = (v: unknown): void => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(take);
    else if (v && typeof v === "object") take((v as { type?: unknown }).type);
  };
  type G = Record<string, unknown> | undefined;
  const j = (json ?? {}) as Record<string, unknown>;
  for (const g of [j, j.generationConfig as G, j.generation_config as G]) {
    take(g?.responseModalities);
    take(g?.response_modalities);
  }
  take(j.response_format);
  take(j.responseFormat);
  return out;
}

function mediaTask(url: string, json: unknown): boolean {
  const model = (json as { model?: unknown } | null)?.model;
  return MEDIA_TASK.test(url) || MEDIA_TASK.test(String(model ?? ""))
    || outputs(json).some((o) => MEDIA_OUT.test(o));
}

function asksArabic(text: string): boolean {
  for (const m of text.matchAll(ASKS)) {
    const before = text.slice(Math.max(0, (m.index ?? 0) - 40), m.index);
    if (!NEGATED.test(before)) return true;
  }
  return false;
}

function values(json: unknown): string {
  const out: string[] = [];
  walk(json, (s, k) => { if (k !== undefined) out.push(s); });
  return out.join("\n");
}

/** The reason a Gemini request must not go, or null. */
export function doorRefusal(r: { url: string; body?: string }):
string | null {
  const text = r.body;
  if (text === undefined) return null;
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { json = null; }
  if (hasArabicScript(text)) return SCRIPT;
  let why: string | null = null;
  walk(json, (s, k) => {
    if (hasArabicScript(s)) why ??= SCRIPT;
    if (k && LANG_KEY.test(k) && isArabicCode(s.trim())) {
      why ??= `no Arabic language code (${s}) goes to a Google model `
        + "(LEDGER 4mn)";
    }
  });
  if (why) return why;
  if (mediaTask(r.url, json) && asksArabic(json ? values(json) : text)) {
    return "a Google audio or video task may not ask for Arabic output "
      + "(LEDGER 4mn): Claude writes Arabic, ElevenLabs speaks it";
  }
  return null;
}

/** Throws when the request must not go. Call it before the `try` that
 * turns a failed call into "money may have been taken". */
export function assertDoor(r: HttpRequest): void {
  const why = doorRefusal(r);
  if (why) throw new Error(`gemini door: ${why}`);
}

/** The one way an adapter sends a request to a Google address. */
export async function geminiHttp(c: { http: Http }, r: HttpRequest):
Promise<HttpResponse> {
  assertDoor(r);
  return c.http(r);
}
