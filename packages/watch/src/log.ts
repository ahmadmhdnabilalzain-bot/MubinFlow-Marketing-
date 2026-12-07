// Structured logs: one JSON object a line, with the client and the
// unit always present (null when none). Fields are numbers, booleans
// and short strings only; a field that names content is dropped and a
// value that looks like a secret is replaced, so a log can carry ids
// and counts and nothing a client wrote.
export type LogLevel = "debug" | "info" | "warn" | "error";
export type Scope = { client: string | null; unit: string | null };
export type Fields = Record<string, string | number | boolean | null>;
export type Sink = (line: string) => void;

const CONTENT = new RegExp("^(text|body|content|prompt|caption|copy|"
  + "comment|brief|title|headline|message|reply|name|email|phone|"
  + "address|answer|token|secret|key|password|authorization|cookie)$",
"i");
const SECRET_VALUE: RegExp[] = [
  /\bBearer\s+\S+/i, /\bsk-[A-Za-z0-9_-]{8,}/, /\beyJ[\w-]{10,}/,
  /[?&](token|key|secret|sig|signature)=[^&\s]+/i,
  /\b[A-Za-z0-9+/_-]{40,}={0,2}/,
];
const MAX = 120;

export const REDACTED = "[redacted]";

function clean(v: Fields[string]): Fields[string] {
  if (typeof v !== "string") return v;
  if (SECRET_VALUE.some((r) => r.test(v))) return REDACTED;
  return v.length > MAX ? `${v.slice(0, MAX)}…` : v;
}

/** The fields that may be written, cleaned. */
export function safeFields(f: Fields): Fields {
  const out: Fields = {};
  for (const [k, v] of Object.entries(f)) {
    if (CONTENT.test(k)) continue;
    out[k] = clean(v);
  }
  return out;
}

export type Logger = (level: LogLevel, event: string, scope: Scope,
  fields?: Fields) => void;

export function createLogger(sink: Sink, now: () => string): Logger {
  return (level, event, scope, fields = {}) => {
    sink(JSON.stringify({ at: now(), level, event,
      client: clean(scope.client), unit: clean(scope.unit),
      ...safeFields(fields) }));
  };
}

export function memorySink(): { sink: Sink; lines: string[] } {
  const lines: string[] = [];
  return { sink: (l) => { lines.push(l); }, lines };
}
