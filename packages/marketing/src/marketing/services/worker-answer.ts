// What the worker keeps of a platform's answer: plain data, capped,
// with anything that looks like a secret left out, even inside words.
// The ids the next step needs are validated at the door and kept as
// given; every other string is scrubbed. Nothing here reads the answer
// as an instruction.
const SECRETISH = /token|secret|password|authori[sz]ation|credential|key/i;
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

function scrub(text: string): string {
  let t = text.slice(0, MAX_TEXT * 4);
  for (const [re, to] of WORDS) t = t.replace(re, to);
  return t.replace(LONG, LEFT).slice(0, MAX_TEXT);
}

function clean(v: unknown, depth: number): unknown {
  if (typeof v === "string") return scrub(v);
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "boolean" || v === null) return v;
  if (depth >= MAX_DEPTH) return null;
  if (Array.isArray(v)) {
    return v.slice(0, MAX_ITEMS).map((x) => clean(x, depth + 1));
  }
  if (typeof v !== "object") return null;
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v).slice(0, MAX_ITEMS)) {
    if (!SECRETISH.test(k)) out[k] = clean(x, depth + 1);
  }
  return out;
}

/** An answer as the action stores it: JSON data, with secret-looking
 * fields and words left out. `keep` holds the validated ids, written
 * back over whatever the scrub made of them. Too big, it is cut to
 * those ids. */
export function marketingWorkerAnswer(
  answer: unknown, keep: Record<string, string> = {},
): unknown {
  const c = clean(answer, 0);
  const whole = isObject(c) ? { ...c, ...keep } : { value: c, ...keep };
  return JSON.stringify(whole).length <= MAX_BYTES ? whole
    : { truncated: true, ...keep };
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
