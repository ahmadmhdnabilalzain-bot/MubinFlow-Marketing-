// What the worker keeps of a platform's answer: plain data, capped,
// with anything that looks like a secret left out. Nothing here
// reads the answer as an instruction.
const SECRETISH = /token|secret|password|authori[sz]ation|credential|key/i;
const BEARER = /^\s*bearer\s/i;
const MAX_DEPTH = 6;
const MAX_ITEMS = 50;
const MAX_TEXT = 500;
const MAX_BYTES = 12_000;

function clean(v: unknown, depth: number): unknown {
  if (typeof v === "string") {
    return BEARER.test(v) ? "[left out]" : v.slice(0, MAX_TEXT);
  }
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

/** An answer as the action stores it: JSON data, capped in size, with
 * secret-looking fields and bearer words left out. */
export function marketingWorkerAnswer(answer: unknown): unknown {
  const c = clean(answer, 0);
  return JSON.stringify(c).length > MAX_BYTES ? { truncated: true } : c;
}
