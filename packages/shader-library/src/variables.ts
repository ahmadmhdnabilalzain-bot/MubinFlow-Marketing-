// Named scene variables, variants and a small runtime API: set, get,
// on change, manifest. A maker (or a page, a clock, a microphone)
// drives a scene through names instead of reaching into settings.
// Values are checked on the way in; a variant is a named set of values.
export type SceneVariableDef =
  | { name: string; kind: "number"; min: number; max: number;
      default: number; label?: string }
  | { name: string; kind: "colour"; default: string; label?: string }
  | { name: string; kind: "boolean"; default: boolean; label?: string };
export type SceneVariableValue = string | number | boolean;
export type SceneVariants = Record<string,
  Record<string, SceneVariableValue>>;
export type SceneVariableChange = { name: string;
  value: SceneVariableValue; previous: SceneVariableValue };
export type SceneManifest = {
  variables: (SceneVariableDef & { value: SceneVariableValue })[];
  variants: string[];
  variant: string | null;
};
export type SceneVariables = {
  set: (name: string, value: unknown) => SceneVariableValue;
  get: (name: string) => SceneVariableValue;
  values: () => Record<string, SceneVariableValue>;
  onChange: (name: string | "*",
    fn: (c: SceneVariableChange) => void) => () => void;
  setVariant: (name: string) => void;
  readonly variant: string | null;
  manifest: () => SceneManifest;
};

const HEX6 = /^#[0-9a-f]{6}$/i;
const NAME = /^[a-z][A-Za-z0-9_]*$/;

function checked(d: SceneVariableDef, v: unknown): SceneVariableValue {
  const bad = () => new Error(`bad value for ${d.name}`);
  if (d.kind === "number") {
    if (typeof v !== "number" || !Number.isFinite(v)) throw bad();
    return Math.min(d.max, Math.max(d.min, v));
  }
  if (d.kind === "colour") {
    if (typeof v !== "string" || !HEX6.test(v)) throw bad();
    return v.toLowerCase();
  }
  if (typeof v !== "boolean") throw bad();
  return v;
}

function checkDefs(defs: readonly SceneVariableDef[]): void {
  const seen = new Set<string>();
  for (const d of defs) {
    if (!NAME.test(d.name)) throw new Error(`bad name: ${d.name}`);
    if (seen.has(d.name)) throw new Error(`duplicate: ${d.name}`);
    seen.add(d.name);
    if (d.kind === "number" && !(d.min < d.max))
      throw new Error(`bad range for ${d.name}`);
    checked(d, d.default);
  }
}

export function createSceneVariables(defs: readonly SceneVariableDef[],
  variants: SceneVariants = {}): SceneVariables {
  checkDefs(defs);
  const by = new Map(defs.map((d) => [d.name, d]));
  const vals = new Map<string, SceneVariableValue>(
    defs.map((d) => [d.name, checked(d, d.default)]));
  const subs = new Map<string, Set<(c: SceneVariableChange) => void>>();
  const known = (name: string): SceneVariableDef => {
    const d = by.get(name);
    if (!d) throw new Error(`no such variable: ${name}`);
    return d;
  };
  for (const set of Object.values(variants))
    for (const [k, v] of Object.entries(set)) checked(known(k), v);
  let current: string | null = null;
  const emit = (c: SceneVariableChange): void => {
    for (const key of [c.name, "*"])
      for (const fn of [...(subs.get(key) ?? [])]) fn(c);
  };
  const apply = (name: string, raw: unknown): SceneVariableValue => {
    const value = checked(known(name), raw);
    const previous = vals.get(name)!;
    if (value !== previous) { vals.set(name, value);
      emit({ name, value, previous }); }
    return value;
  };
  return {
    set: (name, value) => apply(name, value),
    get: (name) => { known(name); return vals.get(name)!; },
    values: () => Object.fromEntries(vals),
    onChange(name, fn) {
      if (name !== "*") known(name);
      const set = subs.get(name) ?? new Set();
      set.add(fn); subs.set(name, set);
      return () => { set.delete(fn); };
    },
    setVariant(name) {
      const v = variants[name];
      if (!v) throw new Error(`no such variant: ${name}`);
      const next = Object.entries(v).map(([k, x]) =>
        [k, checked(known(k), x)] as const);
      current = name;
      for (const [k, x] of next) apply(k, x);
    },
    get variant() { return current; },
    manifest: () => ({ variables: defs.map((d) =>
      ({ ...d, value: vals.get(d.name)! })),
      variants: Object.keys(variants), variant: current }),
  };
}
