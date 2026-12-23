// Writes src/looks/looks.json from the catalogue rows of the shader
// editor unit (org/horizonx-catalogue d, d2, d3).  npx tsx live/gen-looks.ts
//   [--check]  fails when the file is not what the catalogue gives.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gradientTechnique, isGradient, parseRange, slotsOf, slugOf,
  type CatRow } from "./classify";
import { marketingPaletteAt, MARKETING_PALETTES }
  from "../src/looks/palettes";
import { marketingTechniqueById } from "../src/looks/techniques";
import { BESPOKE } from "../src/looks/bespoke";
import { ROWS_A } from "../src/looks/shader-a";
import type { MarketingLookRow } from "../src/looks/types";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
export const OUT = path.join(here, "../src/looks/looks.json");
/** Team-only notes: which catalogue page each shipped look answers. A
 * client never sees a rival's name or site, so looks.json holds only
 * the look's own id and this file (docs/references) holds the page. */
export const SOURCES = path.join(root,
  "docs/references/shader-looks-sources.json");
const UNIT = "shader-editor";

export function catalogueRows(): CatRow[] {
  const seen = new Map<string, CatRow>();
  for (const p of ["d", "d2", "d3"]) {
    const rows = JSON.parse(readFileSync(path.join(root,
      `org/horizonx-catalogue/${p}.json`), "utf8")) as
      (CatRow & { gap?: { unit: string }; ours?: string[];
        family: string })[];
    for (const r of rows)
      if (r.family === "shader" && !seen.has(r.url)) seen.set(r.url, r);
  }
  return [...seen.values()];
}

const hash = (s: string): number => [...s].reduce(
  (h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const q = (x: number, n = 1000) => Math.round(x * n) / n;

function build(r: CatRow, idx: number): MarketingLookRow {
  const slug = slugOf(r.url);
  const rng = r.controls.ranges.map(parseRange);
  const grad = isGradient(r);
  const first = rng.find((x) => x.group === "Look")!;
  const own = BESPOKE[slug];
  if (!grad && !own) throw new Error(`no bespoke technique for ${slug}`);
  const tech: string = grad ? gradientTechnique(first.label) : own!;
  const t = marketingTechniqueById(tech);
  const h = hash(r.url);
  const pal = marketingPaletteAt(h % MARKETING_PALETTES.length);
  const quad = (p: ReturnType<typeof parseRange>) =>
    [p.min, p.max, p.step, p.def] as [number, number, number, number];
  const stops = rng.find((x) => /Palette Stops/.test(x.label));
  const grain = rng.find((x) => /Grain Amount/.test(x.label));
  // A row with no speed slider still gets ours: 0 to 3, default 1.
  const speed = rng.filter((x) => x.group === "Motion").find(
    (x) => /speed|velocity/i.test(x.label));
  const params = rng.filter((x) => x !== stops && x !== grain
    && x !== speed);
  const spd = speed ? quad(speed) : [0, 3, 0.02, 1] as
    [number, number, number, number];
  const slots = grad ? slotsOf(params.filter((x) => x.group === "Look"))
    : params.map((_, i) => i);
  const choices = r.controls.choices.map((c) => {
    const m = /^choice (\w+): (.*)$/.exec(c)!;
    const options = m[2]!.split(" | ");
    const keep = ["edges", "grainEnabled", ...(t.choiceKeys ?? [])];
    if (!keep.includes(m[1]!)) return null;
    return { key: m[1]!, options, def: m[1] === "edges" ? "off"
      : options[0]! };
  }).filter((c) => c !== null);
  return { id: `${pal.name.toLowerCase()}-${t.id}-${String(idx).padStart(3,
    "0")}`, name: "", tech, answers: [r.url],
  colours: t.colours ? [...t.colours] : [...pal.hex],
  ranges: params.map((p, i) => ({ slot: slots[i]!, min: p.min,
    max: p.max, step: p.step, def: p.def })),
  stops: stops ? quad(stops) : null, grain: grain ? quad(grain) : null,
  speed: spd, choices, seed: [q(((h >>> 3) % 997) / 37),
    q(((h >>> 7) % 991) / 41)] };
}

export function generate(): MarketingLookRow[] {
  const rows = catalogueRows().filter((r) => !process.env["DEV_GENERIC"]
    || isGradient(r)).sort((a, b) => a.url.localeCompare(b.url));
  const out = rows.map((r, i) => build(r, i + 1));
  const seenName = new Map<string, number>();
  for (const l of out) {
    const t = marketingTechniqueById(l.tech);
    const base = `${t.name}, ${MARKETING_PALETTES.find((p) =>
      l.id.startsWith(p.name.toLowerCase()))?.name ?? "own palette"}`;
    const n = (seenName.get(base) ?? 0) + 1; seenName.set(base, n);
    l.name = n === 1 ? base : `${base} ${n}`;
  }
  // our own designs follow; they answer no catalogue page
  return [...out, ...ROWS_A];
}

/** Compact JSON, broken after commas so no line passes 78 characters. */
export function wrapJson(j: string, max = 78): string {
  let out = "", line = 0, str = false, esc = false, brk = -1;
  for (const ch of j) {
    out += ch; line++;
    if (str) { if (esc) esc = false; else if (ch === "\\") esc = true;
      else if (ch === '"') str = false; }
    else if (ch === '"') str = true;
    else if (ch === ",") brk = out.length;
    if (line > max && brk > 0) {
      out = out.slice(0, brk) + "\n " + out.slice(brk);
      line = out.length - out.lastIndexOf("\n") - 1; brk = -1;
    }
  }
  return out;
}

/** The shipped form: `answers` is the look's own neutral id. */
const shipped = (r: MarketingLookRow): MarketingLookRow =>
  ({ ...r, answers: [r.id] });
export const toText = (rows: MarketingLookRow[]): string => "[\n"
  + rows.map((r) => wrapJson(JSON.stringify(shipped(r)))).join(",\n")
  + "\n]\n";
/** A page url is the shared base plus its slug, so no line is long. */
export const toSources = (rows: MarketingLookRow[]): string => {
  const base = "https://horizonx.so/shaders/";
  const own = new Set(ROWS_A.map((r) => r.id));
  const theirs = rows.filter((r) => !own.has(r.id));
  const pages = Object.fromEntries(theirs.map((r) => {
    if (!r.answers[0]!.startsWith(base)) throw new Error(r.answers[0]);
    return [r.id, r.answers[0]!.slice(base.length)];
  }));
  return `${JSON.stringify({ note: "Team notes, never shipped.", base, pages },
  null, 1)}\n`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = generate();
  const text = toText(rows), src = toSources(rows);
  if (process.argv.includes("--check")) {
    if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== text
      || !existsSync(SOURCES) || readFileSync(SOURCES, "utf8") !== src) {
      console.error("looks.json is stale: npx tsx live/gen-looks.ts");
      process.exitCode = 1;
    }
  } else {
    writeFileSync(OUT, text); writeFileSync(SOURCES, src);
    console.log("wrote", OUT, SOURCES);
  }
}
