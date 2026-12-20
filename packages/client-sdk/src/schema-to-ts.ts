// A small JSON Schema (draft 2020-12, as zod writes it) to TypeScript
// text. Only what the client API's file uses: objects, arrays, enums,
// constants, unions, nullable types and records.
type S = { type?: string | string[]; enum?: unknown[]; const?: unknown;
  properties?: Record<string, S>; required?: string[];
  additionalProperties?: boolean | S; items?: S; anyOf?: S[];
  oneOf?: S[]; default?: unknown };
export type Mode = "in" | "out";

const WIDTH = 76;
const key = (k: string) => /^[A-Za-z_$][\w$]*$/.test(k)
  ? k : JSON.stringify(k);

function union(parts: string[], ind: string): string {
  const uniq = [...new Set(parts)];
  if (uniq.length === 1) return uniq[0]!;
  const one = uniq.join(" | ");
  if (!one.includes("\n") && ind.length + one.length < WIDTH) return one;
  const pad = `${ind}  | `;
  return `\n${pad}${uniq.join(`\n${pad}`)}`;
}

function object(s: S, ind: string, mode: Mode): string {
  const props = Object.entries(s.properties ?? {});
  const need = new Set(s.required ?? []);
  if (props.length === 0 && typeof s.additionalProperties === "object") {
    return `Record<string, ${ts(s.additionalProperties, ind, mode)}>`;
  }
  if (props.length === 0) return "Record<string, never>";
  const inner = `${ind}  `;
  const rows = props.map(([k, v]) => {
    const opt = !need.has(k) || (mode === "in" && "default" in v);
    return `${inner}${key(k)}${opt ? "?" : ""}: ${ts(v, inner, mode)};`;
  });
  return `{\n${rows.join("\n")}\n${ind}}`;
}

function scalar(type: string, s: S, ind: string, mode: Mode): string {
  if (type === "null") return "null";
  if (type === "string" || type === "boolean") return type;
  if (type === "number" || type === "integer") return "number";
  if (type === "array") {
    return `Array<${ts(s.items ?? {}, ind, mode)}>`;
  }
  return type === "object" ? object(s, ind, mode) : "unknown";
}

export function ts(s: S, ind = "", mode: Mode = "out"): string {
  if (s.const !== undefined) return JSON.stringify(s.const);
  if (s.enum) return union(s.enum.map((v) => JSON.stringify(v)), ind);
  const alts = s.anyOf ?? s.oneOf;
  if (alts) return union(alts.map((a) => ts(a, ind, mode)), ind);
  const types = Array.isArray(s.type) ? s.type : s.type ? [s.type] : [];
  if (types.length === 0) return "unknown";
  return union(types.map((t) => scalar(t, s, ind, mode)), ind);
}
