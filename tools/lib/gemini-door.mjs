// LEDGER 4mn: Gemini never touches Arabic. The one door every Gemini or
// Google relay call goes through. It refuses, before any request leaves,
// a body that holds Arabic letters or an Arabic language code, and an
// audio or video task that asks for Arabic output. A refusal is a thrown
// error; there is no fallback. The twin is
// packages/media-gen/src/gemini-door.ts; the scan that holds every call
// site to the door is tools/lib/no-gemini-arabic.mjs (doorProblems).
// LEDGER 4or: a text task that only DESCRIBES a video may name Arabic
// text in English words; letters and language codes are still refused.

/** The paid Google hosts, here and nowhere else. */
export const GOOGLE_HOSTS = [
  'generativelanguage.googleapis.com',
  'mf-gemini-relay.mubinflow.workers.dev',
  'mf-google-relay.mubinflow.workers.dev',
];
/** The Gemini API through the owner's relay, v1beta. */
export const GEMINI_V1BETA = `https://${GOOGLE_HOSTS[1]}/`
  + `${GOOGLE_HOSTS[0]}/v1beta`;

/** Arabic, Arabic Supplement, Extended-A, Presentation Forms A and B. */
const LETTERS = new RegExp('[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF'
  + '\\uFB50-\\uFDFF\\uFE70-\\uFEFF]');
const CODE = /^(ar|ara|arb|arz)([-_]|$)/i;
const LANG_KEY = new RegExp('^(lang|language|languageCode|language_code'
  + '|locale|hl|\\w*Language|\\w*_language)$', 'i');
const MEDIA_TASK = /veo|tts|lyria|audio|(^|[-/:._])live([-/:._]|$)/i;
const MEDIA_OUT = /^(audio|video)$/i;
const ASKS = /\b(arabic|emirati|khaleeji|gulf|ar-[A-Za-z]{2})\b/gi;
const NEGATED = /\b(no|not|never|without|avoid|nor|none)\b[^.\n]{0,25}$/i;

function walk(v, visit, key) {
  if (typeof v === 'string') visit(v, key);
  else if (Array.isArray(v)) v.forEach((x) => walk(x, visit, key));
  else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      visit(k, undefined);
      walk(x, visit, k);
    }
  }
}

/** The body as text, or null when it is not text (bytes of a file). */
function textOf(body) {
  if (typeof body === 'string') return body;
  return null;
}

/** What the request asks to be made: the modalities, or the type of
 * the response format. Input parts are not looked at. */
function outputs(json) {
  const out = [];
  const take = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(take);
    else if (v && typeof v === 'object') take(v.type);
  };
  for (const g of [json, json?.generationConfig, json?.generation_config]) {
    take(g?.responseModalities);
    take(g?.response_modalities);
  }
  take(json?.response_format);
  take(json?.responseFormat);
  return out;
}

function mediaTask(url, json) {
  return MEDIA_TASK.test(String(url))
    || MEDIA_TASK.test(String(json?.model ?? ''))
    || outputs(json).some((o) => MEDIA_OUT.test(o));
}

function asksArabic(text) {
  for (const m of text.matchAll(ASKS)) {
    if (!NEGATED.test(text.slice(Math.max(0, m.index - 40), m.index))) {
      return true;
    }
  }
  return false;
}

/** The reason a Gemini request must not go, or null. `body` is the
 * request body when it is text. */
export function doorRefusal({ url = '', body } = {}) {
  const text = textOf(body);
  if (text === null) return null;
  let json = null;
  try { json = JSON.parse(text); } catch { json = null; }
  if (LETTERS.test(text)) {
    return 'no Arabic script goes to a Google model (LEDGER 4mn)';
  }
  let why = null;
  walk(json, (s, k) => {
    if (LETTERS.test(s)) why ??= 'no Arabic script goes to a Google '
      + 'model (LEDGER 4mn)';
    if (k && LANG_KEY.test(k) && CODE.test(s.trim())) {
      why ??= `no Arabic language code (${s}) goes to a Google model `
        + '(LEDGER 4mn)';
    }
  });
  if (why) return why;
  if (mediaTask(url, json)
    && asksArabic(json ? collect(json) : text)) {
    return 'a Google audio or video task may not ask for Arabic output '
      + '(LEDGER 4mn): Claude writes Arabic, ElevenLabs speaks it';
  }
  return null;
}

function collect(json) {
  const out = [];
  walk(json, (s, k) => { if (k !== undefined) out.push(s); });
  return out.join('\n');
}

/** Throws when the request must not go; returns `init` otherwise. */
export function throughDoor(url, init = {}) {
  const why = doorRefusal({ url: String(url), body: init.body });
  if (why) throw new Error(`gemini door: ${why}`);
  return init;
}

/** `gatedFetch` behind the door: the one way source code sends a
 * request to a Gemini or Google relay address. */
export async function geminiFetch(url, init = {}) {
  throughDoor(url, init);
  const { gatedFetch } = await import('./usage.mjs');
  return gatedFetch(url, init);
}
