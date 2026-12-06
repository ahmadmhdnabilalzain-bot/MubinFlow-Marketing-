// What the worker keeps of a platform's answer: plain data, capped,
// with anything that looks like a secret left out, even inside words.
// The ids the next step needs are taken out first, then the rest is
// cut. Nothing here reads the answer as an instruction.
const SECRETISH = /token|secret|password|authori[sz]ation|credential|key/i;
const IDLIKE = /(^id$|Id$|_id$)/;
const MAX_DEPTH = 6;
const MAX_ITEMS = 50;
const MAX_TEXT = 500;
const MAX_BYTES = 12_000;
const LEFT = "[left out]";

const WORDS: [RegExp, string][] = [
  [/authori[sz]ation\s*[:=][^\n]*/gi, LEFT],
  [/\bbearer\s+\S+/gi, LEFT],
  [new RegExp("\\b[\\w-]*(token|key|secret|signature|code|password|passwd"
    + "|sig)\"?\\s*=\\s*[^&\\s\"']+", "gi"), LEFT],
  [/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, LEFT],
  [/\bsk-[A-Za-z0-9_-]{3,}/g, LEFT],
];
const LONG = /[A-Za-z0-9+/=_-]{32,}/g;

function scrub(text: string, id: boolean): string {
  let t = text.slice(0, MAX_TEXT * 4);
  for (const [re, to] of WORDS) t = t.replace(re, to);
  if (!id) t = t.replace(LONG, LEFT);
  return t.slice(0, MAX_TEXT);
}

function clean(v: unknown, depth: number, id: boolean): unknown {
  if (typeof v === "string") return scrub(v, id);
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "boolean" || v === null) return v;
  if (depth >= MAX_DEPTH) return null;
  if (Array.isArray(v)) {
    return v.slice(0, MAX_ITEMS).map((x) => clean(x, depth + 1, false));
  }
  if (typeof v !== "object") return null;
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v).slice(0, MAX_ITEMS)) {
    if (!SECRETISH.test(k)) out[k] = clean(x, depth + 1, IDLIKE.test(k));
  }
  return out;
}

/** The ids of an answer by path, down three levels. */
function idsOf(v: unknown, path = "", depth = 0,
  out: Record<string, string> = {}): Record<string, string> {
  if (!v || typeof v !== "object" || depth > 3 || Array.isArray(v)) {
    return out;
  }
  for (const [k, x] of Object.entries(v)) {
    const at = path ? `${path}.${k}` : k;
    if (typeof x === "string" && IDLIKE.test(k) && !SECRETISH.test(k)
      && x.length <= 200) out[at] = scrub(x, true);
    else idsOf(x, at, depth + 1, out);
  }
  return out;
}

/** An answer as the action stores it: JSON data, with secret-looking
 * fields and words left out. Too big, it is cut to its ids. */
export function marketingWorkerAnswer(answer: unknown): unknown {
  const c = clean(answer, 0, false);
  if (JSON.stringify(c).length <= MAX_BYTES) return c;
  const ids = idsOf(answer);
  const top = Object.fromEntries(Object.entries(ids)
    .filter(([k]) => !k.includes(".")));
  return { truncated: true, ...top, ids };
}
