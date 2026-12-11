// What is read once, from the first size: the brand, the structure,
// the markdown and the assets, with the files of the assets.
import { mkdirSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { read } from "@payroll/marketing-web-read";
import { buildTokens } from "./brand";
import { readBrandRaw } from "./inpage-brand";
import { readAssets, readMarkdown, readMeta } from "./inpage-page";
import type { Kept, Scene } from "./scene";
import type {
  AssetItem, CaptureOptions, Section, ViewResult,
} from "./types";

const EXT: Record<string, string> = { "image/png": ".png",
  "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp",
  "image/svg+xml": ".svg", "image/avif": ".avif", "video/mp4": ".mp4",
  "video/webm": ".webm" };

function sectionAt(sections: Section[], y: number): number | null {
  const hit = sections.find((s) => y >= s.box.y && y < s.box.y + s.box.h);
  return hit ? hit.index : null;
}

/** Lists the assets; with `keep`, writes the ones that were loaded. */
export async function readAssetList(sc: Scene, v: ViewResult,
  out: string, keep: boolean): Promise<AssetItem[]> {
  const raw = await sc.page.evaluate(readAssets);
  const seen = new Set<string>();
  const items: AssetItem[] = [];
  for (const a of raw) {
    const key = a.kind + a.src + a.box.y + a.box.x;
    if (seen.has(key)) continue;
    seen.add(key);
    const { box, ...rest } = a;
    items.push({ ...rest, section: sectionAt(v.sections, box.y + box.h / 2) });
  }
  if (keep) saveAssets(items, sc.kept, out);
  return items;
}

function saveAssets(items: AssetItem[], kept: Kept, out: string) {
  mkdirSync(join(out, "assets"), { recursive: true });
  const done = new Map<string, string>();
  for (const it of items) {
    if (done.has(it.src)) { it.file = done.get(it.src) as string; continue; }
    const got = kept.get(it.src);
    if (it.src.startsWith("data:")) { it.note = "inline data, not saved";
      continue; }
    if (!got) { it.note = it.kind === "video" ? "video not downloaded "
      + "(streamed or too large)" : "not kept (missing, or too large)";
    continue; }
    const ext = EXT[got.type.split(";")[0]!.trim()]
      ?? (extname(new URL(it.src).pathname) || ".bin");
    const name = `assets/${String(done.size + 1).padStart(3, "0")}${ext}`;
    writeFileSync(join(out, name), got.bytes);
    done.set(it.src, name); it.file = name;
  }
}

/** The brand tokens, with the logo's svg written beside them. */
export async function readBrand(sc: Scene, out: string,
  v: ViewResult) {
  const raw = await sc.page.evaluate(readBrandRaw);
  const tokens = buildTokens(raw, v.firstScreenColours);
  if (raw.logo?.svg) writeFileSync(join(out, "logo.svg"), raw.logo.svg);
  writeFileSync(join(out, "brand.json"), JSON.stringify(tokens, null, 2));
  return tokens;
}

/** The page's text as web-read gives it; the page's own plain
 * extraction stands in when the reader cannot read it. */
async function pageMarkdown(sc: Scene, o: CaptureOptions):
  Promise<{ text: string; source: string }> {
  try {
    const r = await read(sc.finalUrl, { obeyRobots: true,
      ...(o.upstream ? { upstream: o.upstream } : {}),
      ...(o.chromium ? { chromium: o.chromium } : {}),
      ...(o.allowLocal ? { allowLocal: true, gapMs: 0 } : {}) });
    if (r.markdown.trim() !== "") {
      return { text: r.markdown, source: "web-read" };
    }
  } catch { /* the plain extraction below stands in */ }
  return { text: await sc.page.evaluate(readMarkdown),
    source: "plain extraction" };
}

/** Metadata, the accessibility tree and the page's text. */
export async function readStructure(sc: Scene, out: string,
  o: CaptureOptions = {}) {
  const meta = await sc.page.evaluate(readMeta);
  const aria = await sc.page.locator("body").ariaSnapshot()
    .catch(() => "");
  const md = await pageMarkdown(sc, o);
  writeFileSync(join(out, "aria.yaml"), aria);
  writeFileSync(join(out, "page.md"), md.text);
  return { meta, files: { aria: "aria.yaml", markdown: "page.md" },
    markdownSource: md.source };
}
