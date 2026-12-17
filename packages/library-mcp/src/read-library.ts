// Reads the repository's own text libraries into catalogue items:
// the web-technique entries, the sound-craft notes and the DESIGN.md
// guide. Read only; nothing here writes or calls a model.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingItem, MarketingWeight } from "./types";

export const WEB_DIR = "skills/web-library";
export const SOUND_DIRS = ["skills/sound-designer/library/sound-craft",
  "skills/sound-designer/library/hearing-accessibility"];

const STACKS = ["three", "react", "svelte", "gsap", "ogl", "webgl",
  "css", "lenis", "vue", "astro", "next", "canvas", "video"];

const slug = (s: string): string => s.toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** Bullet fields of one entry, continuation lines joined. */
function fields(lines: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  let key = "";
  for (const l of lines) {
    const m = /^- ([A-Za-z ]+): (.*)$/.exec(l);
    if (m) { key = m[1]!.toLowerCase(); out[key] = m[2]!; }
    else if (key && /^\s+\S/.test(l)) out[key] += " " + l.trim();
  }
  return out;
}

function weightOf(built: string): MarketingWeight {
  if (/three|webgl|video|3d/i.test(built)) return "rich";
  return /gsap|canvas|scroll/i.test(built) ? "standard" : "light";
}

/** Items from one web-library file; ids are `web/<file>/<title>`. */
export function parseWebFile(file: string, text: string,
  rel: string): MarketingItem[] {
  const stem = path.basename(file, ".md");
  const seen = new Map<string, number>();
  return text.split(/^### /m).slice(1).map((block) => {
    const [head = "", ...rest] = block.split("\n");
    const m = /^(.*?)(?: \((\S+)\))?\s*$/.exec(head)!;
    const f = fields(rest);
    const base = `web/${stem}/${slug(m[1]!)}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    const built = f["built with"] ?? "";
    const tech = (f.techniques ?? "").split(/,\s*/).filter(Boolean);
    const item: MarketingItem = { id: n > 1 ? `${base}-${n}` : base,
      kind: "library", title: m[1]!,
      summary: f.idea ?? "", tags: tech,
      moods: tech, weight: weightOf(built + " " + tech.join(" ")),
      stacks: STACKS.filter((s) => new RegExp(`\\b${s}`, "i")
        .test(built)), source: rel, text: `### ${block}`.trimEnd() };
    if (m[2]) item.url = m[2].startsWith("http") ? m[2]
      : `https://${m[2]}`;
    if (f.sector) item.sector = f.sector;
    return item;
  });
}

/** One sound-craft note as an item: title, first real paragraph. */
export function parseSoundFile(file: string, text: string,
  rel: string): MarketingItem {
  const lines = text.split("\n");
  const title = (lines.find((l) => l.startsWith("# ")) ?? "# ")
    .slice(2).trim() || path.basename(file, ".md");
  const para = lines.slice(1).join("\n").split(/\n\s*\n/)
    .map((p) => p.trim()).find((p) => p && !p.startsWith("Verified:")
      && !p.startsWith("#")) ?? "";
  const stem = path.basename(file, ".md");
  return { id: `sound/${stem}`, kind: "sound", title,
    summary: para.replace(/\s+/g, " ").slice(0, 300),
    tags: stem.split("-"), moods: [], stacks: [], weight: "light",
    source: rel };
}

function mdFiles(dir: string): string[] {
  return readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
}

export function readWebItems(root: string): MarketingItem[] {
  const dir = path.join(root, WEB_DIR);
  return mdFiles(dir).filter((f) => f !== "SKILL.md"
    && f !== "design-md.md" && f !== "sources.md").flatMap((f) =>
    parseWebFile(f, readFileSync(path.join(dir, f), "utf8"),
      `${WEB_DIR}/${f}`));
}

export function readSoundItems(root: string): MarketingItem[] {
  return SOUND_DIRS.flatMap((d) => mdFiles(path.join(root, d))
    .filter((f) => f !== "index.md").map((f) => parseSoundFile(f,
      readFileSync(path.join(root, d, f), "utf8"), `${d}/${f}`)));
}
