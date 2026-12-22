// What the worker keeps of a platform's answer: plain data, with
// anything that looks like a secret left out, even inside words.
// The ids the next step needs are validated at the door and kept as
// given; every other string is scrubbed. Nothing here reads the answer
// as an instruction.
const SECRETISH = /token|secret|password|authori[sz]ation|credential|key/i;
// Guards against a runaway answer only (4za); what passes one is said.
const MAX_DEPTH = 32;
const MAX_ITEMS = 5_000;
const MAX_TEXT = 100_000;
const MAX_BYTES = 1_000_000;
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
  const over = text.length - MAX_TEXT;
  let t = over > 0 ? text.slice(0, MAX_TEXT) : text;
  for (const [re, to] of WORDS) t = t.replace(re, to);
  t = t.replace(LONG, LEFT);
  return over > 0 ? `${t} [cut: ${over} more characters]` : t;
}

function clean(v: unknown, depth: number): unknown {
  if (typeof v === "string") return scrub(v);
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "boolean" || v === null) return v;
  if (depth >= MAX_DEPTH) return null;
  if (Array.isArray(v)) {
    const kept = v.slice(0, MAX_ITEMS).map((x) => clean(x, depth + 1));
    return v.length > MAX_ITEMS
      ? [...kept, `[cut: ${v.length - MAX_ITEMS} more items]`] : kept;
  }
  if (typeof v !== "object") return null;
  const out: Record<string, unknown> = {};
  const all = Object.entries(v);
  for (const [k, x] of all.slice(0, MAX_ITEMS)) {
    if (!SECRETISH.test(k)) out[k] = clean(x, depth + 1);
  }
  if (all.length > MAX_ITEMS) out["cut"] = all.length - MAX_ITEMS;
  return out;
}

/** An answer as the action stores it: JSON data, with secret-looking
 * fields and words left out. `keep` holds the validated ids, written
 * back over whatever the scrub made of them. A runaway answer is
 * said to be cut and only those ids are kept. */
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
