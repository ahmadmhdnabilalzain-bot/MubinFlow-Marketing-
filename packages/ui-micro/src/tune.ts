// Tuning schema: the few knobs each control exposes. A schema is data,
// so a panel, an export or an agent can drive a control from it.
export type Bi = { en: string; ar: string };
export type TuneField =
  | { key: string; kind: "number"; label: Bi; min: number; max: number;
      step: number; def: number }
  | { key: string; kind: "boolean"; label: Bi; def: boolean }
  | { key: string; kind: "enum"; label: Bi; options: readonly string[];
      def: string };
export type TuneSchema = readonly TuneField[];
export type TuneValue = number | boolean | string;
export type Tune = Record<string, TuneValue>;

export function tuneDefaults(schema: TuneSchema): Tune {
  const out: Tune = {};
  for (const f of schema) out[f.key] = f.def;
  return out;
}

function snap(f: Extract<TuneField, { kind: "number" }>, v: number): number {
  const steps = Math.round((v - f.min) / f.step);
  const n = f.min + steps * f.step;
  return Math.min(f.max, Math.max(f.min, Number(n.toFixed(6))));
}

function one(f: TuneField, v: TuneValue | undefined): TuneValue {
  if (f.kind === "number")
    return typeof v === "number" && Number.isFinite(v) ? snap(f, v) : f.def;
  if (f.kind === "boolean") return typeof v === "boolean" ? v : f.def;
  return typeof v === "string" && f.options.includes(v) ? v : f.def;
}

/** Keeps only known keys; a wrong type, an unknown option or a number
 * out of range falls back to the default or the nearest step. */
export function resolveTune(schema: TuneSchema,
  input?: Partial<Tune>): Tune {
  const out: Tune = {};
  for (const f of schema) out[f.key] = one(f, input?.[f.key]);
  return out;
}


/** Problems in a schema itself; an empty list means it is sound. */
export function tuneIssues(schema: TuneSchema): string[] {
  const bad: string[] = [];
  const seen = new Set<string>();
  for (const f of schema) {
    if (seen.has(f.key)) bad.push(`duplicate key ${f.key}`);
    seen.add(f.key);
    if (!f.label.en.trim()) bad.push(`${f.key}: no English label`);
    // the Arabic place holds the gated Arabic, or the English until the
    // gate passes it; the store check proves the filed Arabic
    if (!f.label.ar.trim()) bad.push(`${f.key}: no Arabic label`);
    if (resolveTune([f], { [f.key]: f.def })[f.key] !== f.def)
      bad.push(`${f.key}: default is not valid`);
    if (f.kind === "number" && (f.min >= f.max || f.step <= 0))
      bad.push(`${f.key}: bad range`);
  }
  return bad;
}
