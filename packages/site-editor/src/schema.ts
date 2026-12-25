// The settings schema of an effect or section, derived from the
// site-shaders presets (read only): the colour slots come from the
// demo spec, and a control exists only where the shader reads the
// uniform it drives (u_scroll, u_mouse, u_tex). Each control says
// whether the exported snippet carries it ("exported") or it only
// shapes the preview.
import { MARKETING_DEMOS, MARKETING_OFFERED_EFFECTS, PRESET_NAMES,
  buildPreset, marketingAtlasFile, marketingDrawnReason,
  type MarketingDemoSpec, type PresetName }
  from "@payroll/marketing-site-shaders";

export type MarketingEditorControl =
  | { kind: "colour"; key: string; default: string; exported: true }
  | { kind: "range"; key: string; min: number; max: number;
      step: number; default: number; exported: boolean }
  | { kind: "toggle"; key: string; default: boolean; exported: boolean }
  | { kind: "select"; key: string; options: string[]; default: string;
      exported: boolean }
  | { kind: "text"; key: string; default: string; exported: boolean };

export type MarketingEditorSchema = {
  name: PresetName;
  kind: "background" | "effect" | "section";
  controls: MarketingEditorControl[];
  /** The atlas picture file the card effects show, if any. */
  atlas: string | null;
};
export type MarketingEditorValue = string | number | boolean;
export type MarketingEditorSettings = Record<string, MarketingEditorValue>;

const BACKGROUND_HEXES = ["#10151c", "#2b3fff", "#f4f2ee"];
export const MARKETING_EDITOR_PRESETS: readonly PresetName[] = [
  ...PRESET_NAMES, ...MARKETING_OFFERED_EFFECTS];

const spec = (n: PresetName): MarketingDemoSpec | undefined =>
  MARKETING_DEMOS.find((d) => d.name === n);
const reads = (src: string, u: string) =>
  src.split(u).length - 1 > 1;

function colours(hexes: readonly string[]): MarketingEditorControl[] {
  return hexes.map((h, i) => ({ kind: "colour", key: `colour${i}`,
    default: h, exported: true }));
}

function sectionControls(s: MarketingDemoSpec): MarketingEditorControl[] {
  return [
    { kind: "text", key: "title", default: s.title, exported: true },
    { kind: "text", key: "lead", default: s.lead, exported: true },
    { kind: "select", key: "layout", options: ["band", "side", "full"],
      default: s.layout, exported: true },
    { kind: "toggle", key: "dark", default: s.dark, exported: true }];
}

function previewControls(frag: string): MarketingEditorControl[] {
  const out: MarketingEditorControl[] = [
    { kind: "toggle", key: "paused", default: false, exported: false },
    { kind: "range", key: "time", min: 0, max: 120, step: 0.5,
      default: 0, exported: false }];
  if (reads(frag, "u_mouse"))
    out.push({ kind: "range", key: "pointerX", min: 0, max: 1,
      step: 0.01, default: 0.5, exported: false },
    { kind: "range", key: "pointerY", min: 0, max: 1, step: 0.01,
      default: 0.5, exported: false });
  return out;
}

/** The schema for `name`; `section` adds the page-section words and
 * layout of the preset's demo hero. */
export function marketingEditorSchema(name: PresetName,
  section = false): MarketingEditorSchema {
  const drawn = marketingDrawnReason(name);
  if (drawn) throw new Error(drawn);
  if (!MARKETING_EDITOR_PRESETS.includes(name))
    throw new Error(`no editor schema for preset: ${String(name)}`);
  const s = spec(name);
  if (section && !s) throw new Error(`no section for preset: ${name}`);
  const hexes = s ? s.hexes : BACKGROUND_HEXES;
  const frag = buildPreset(name, hexes).fragment;
  const controls: MarketingEditorControl[] = [...colours(hexes)];
  if (reads(frag, "u_scroll"))
    controls.push({ kind: "range", key: "scrollRate", min: 0, max: 2,
      step: 0.05, default: 0.6, exported: !section });
  controls.push(
    { kind: "range", key: "maxDpr", min: 1, max: 2, step: 0.25,
      default: 1.5, exported: !section },
    { kind: "toggle", key: "budget", default: true, exported: true });
  // a card effect always carries its pictures: there is no switch
  const atlas = s?.atlas ? marketingAtlasFile(s) : null;
  if (section && s) controls.push(...sectionControls(s));
  controls.push(...previewControls(frag));
  return { name, kind: section ? "section"
    : s ? "effect" : "background", controls, atlas };
}

export function marketingEditorDefaults(
  schema: MarketingEditorSchema): MarketingEditorSettings {
  return Object.fromEntries(schema.controls.map(
    (c) => [c.key, c.default]));
}

const HEX6 = /^#[0-9a-f]{6}$/i;

/** Settings from outside (a URL, a request body) checked against the
 * schema: unknown keys and wrong types throw, numbers are clamped. */
export function marketingEditorNormalise(schema: MarketingEditorSchema,
  raw: unknown): MarketingEditorSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    throw new Error("settings must be an object");
  const out = marketingEditorDefaults(schema);
  const by = new Map(schema.controls.map((c) => [c.key, c]));
  for (const [k, v] of Object.entries(raw)) {
    const c = by.get(k);
    if (!c) throw new Error(`unknown setting: ${k}`);
    out[k] = checked(c, v);
  }
  return out;
}

function checked(c: MarketingEditorControl,
  v: unknown): MarketingEditorValue {
  const bad = () => new Error(`bad value for ${c.key}`);
  switch (c.kind) {
    case "colour":
      if (typeof v !== "string" || !HEX6.test(v)) throw bad();
      return v.toLowerCase();
    case "range":
      if (typeof v !== "number" || !Number.isFinite(v)) throw bad();
      return Math.min(c.max, Math.max(c.min, v));
    case "toggle":
      if (typeof v !== "boolean") throw bad();
      return v;
    case "select":
      if (typeof v !== "string" || !c.options.includes(v)) throw bad();
      return v;
    case "text":
      if (typeof v !== "string" || v.length > 200) throw bad();
      return v;
  }
}
