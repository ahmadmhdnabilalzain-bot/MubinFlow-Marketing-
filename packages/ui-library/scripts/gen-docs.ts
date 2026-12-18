// Writes docs/components/*.md and catalogue.json from the specs, so
// the docs cannot drift from the code. `--check` fails if they differ.
import { existsSync, mkdirSync, readFileSync, writeFileSync }
  from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_SPECS, parseParts, parseProps, type MarketingSpec }
  from "../src";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MEDIA = "lab/w-component-library";
const WIDTH = 80;

function wrap(text: string, first: string, rest: string): string[] {
  const out: string[] = [];
  let line = first;
  for (const w of text.split(" ")) {
    if (line.trim() && (line + " " + w).length > WIDTH) {
      out.push(line); line = rest + w;
    } else line += (line.trim() && !line.endsWith(" ") ? " " : "") + w;
  }
  out.push(line);
  return out;
}

function table(rows: string[][]): string[] {
  const line = (r: string[]) => `| ${r.join(" | ")} |`;
  const out = [line(rows[0]!), line(rows[0]!.map(() => "---")),
    ...rows.slice(1).map(line)];
  for (const l of out) if (l.length > WIDTH)
    throw new Error(`table row over ${WIDTH} characters: ${l}`);
  return out;
}

function page(s: MarketingSpec): string {
  const props = parseProps(s).flatMap((p) => wrap(p.doc,
    `- \`${p.name}\` (${p.type}${p.required ? ", required" : ""}): `, "  "));
  const parts = table([["Part", "Element", "Role or name"],
    ...parseParts(s).map((p) => [p.part, `\`${p.element}\``, p.role])]);
  const list = (xs: string[]) => xs.flatMap((x) => wrap(x, "- ", "  "));
  return [`# ${s.name}`, "", ...wrap(s.summary, "", ""), "",
    `Media, in \`${MEDIA}\`:`, `- \`covers/${s.id}-1440.webp\``,
    `- \`covers/${s.id}-390.webp\``, `- \`loops/${s.id}.mp4\``, "",
    "Languages: English and Arabic (right to left). Modes: light, dark.",
    `Family: ${s.family}. Wrap it in \`MarketingProvider\`.`, "",
    "## Props", "", ...props, "", "## Parts (semantic table)", "",
    ...parts, "", "## Keyboard", "", ...list(s.keyboard), "",
    "## Screen reader", "", ...list(s.screenReader), "",
    "## Motion and reduced motion", "", ...wrap(s.motion, "", ""), "",
    "## Targets", "", "Every control is at least 44px by 44px, in "
      .concat("both languages."), ""].join("\n");
}

function index(): string {
  const by = new Map<string, MarketingSpec[]>();
  for (const s of MARKETING_SPECS)
    by.set(s.family, [...(by.get(s.family) ?? []), s]);
  const body = [...by].flatMap(([f, ss]) => [`## ${f}`, "",
    ...ss.map((s) => `- [${s.name}](${s.id}.md)`), ""]);
  return ["# Components", "", `${MARKETING_SPECS.length} components, `
    + "each in English and Arabic, light and dark.", "", ...body].join("\n");
}

function catalogue(): string {
  const rows = MARKETING_SPECS.map((s) => ({
    id: s.id, name: s.name, family: s.family,
    docs: `docs/components/${s.id}.md`,
    props: parseProps(s).map((p) => p.name),
    parts: parseParts(s).map((p) => p.part),
    cover: `covers/${s.id}-1440.webp`, phone: `covers/${s.id}-390.webp`,
    loop: `loops/${s.id}.mp4`,
  }));
  return JSON.stringify({ package: "@payroll/marketing-ui-library",
    licence: "LICENSE (CC0-style, ours)", languages: ["en", "ar"],
    modes: ["light", "dark"], media: MEDIA, count: rows.length,
    components: rows }, null, 1) + "\n";
}

const files = new Map<string, string>([
  ["catalogue.json", catalogue()], ["docs/components/README.md", index()],
  ...MARKETING_SPECS.map((s) => [`docs/components/${s.id}.md`, page(s)] as
    [string, string]),
]);
for (const [f, t] of files) for (const l of t.split("\n"))
  if (l.length > WIDTH) throw new Error(`${f}: line over ${WIDTH}: ${l}`);

const check = process.argv.includes("--check");
const stale: string[] = [];
for (const [f, text] of files) {
  const p = join(ROOT, f);
  if (check) {
    if (!existsSync(p) || readFileSync(p, "utf8") !== text) stale.push(f);
  } else { mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, text); }
}
if (stale.length) {
  console.error(`stale: ${stale.join(", ")}; run pnpm docs`);
  process.exit(1);
}
console.log(`${check ? "checked" : "wrote"} ${files.size} files`);
