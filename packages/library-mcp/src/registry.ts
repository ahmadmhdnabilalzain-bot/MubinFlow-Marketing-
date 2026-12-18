// A shadcn-compatible registry of the library: every item installs
// into a project with `npx shadcn@latest add <base>/r/<name>.json`.
// An effect lands as an html file and, when the shader package offers
// it, a react component; a text entry lands as a markdown note.
import type { MarketingCatalogue } from "./catalogue";
import { marketingExportAs, marketingOfferedFormats } from "./export";
import { marketingReadEntry } from "./handlers";
import type { MarketingItem } from "./types";
import type { PresetName } from "@payroll/marketing-site-shaders";

export const MARKETING_REGISTRY_NAME = "marketing-library";
export const MARKETING_REGISTRY_COLOURS = ["#101820", "#2d6bff",
  "#ffee2d"];
const SCHEMA = "https://ui.shadcn.com/schema";

export type MarketingRegistryFile = { path: string; type: string;
  target?: string; content?: string };
export type MarketingRegistryItem = { $schema: string; name: string;
  type: string; title: string; description: string;
  categories: string[]; files: MarketingRegistryFile[] };

/** The registry name of an item: its id with the slash made a dash. */
export const marketingRegistryName = (id: string) => id.replace(/\//g, "-");

function effectFiles(it: MarketingItem, colours: readonly string[],
  content: boolean): MarketingRegistryFile[] {
  const n = it.id.slice("effect/".length) as PresetName;
  const out: MarketingRegistryFile[] = [{ path: `effects/${n}.html`,
    type: "registry:file", target: `public/marketing/${n}.html`,
    ...(content ? { content: marketingExportAs("html", n, colours)! }
      : {}) }];
  if (marketingOfferedFormats().includes("react")) out.push({
    path: `effects/${n}.tsx`, type: "registry:component",
    target: `components/marketing/${n}.tsx`,
    ...(content ? { content: marketingExportAs("react", n, colours)! }
      : {}) });
  return out;
}

function noteFile(c: MarketingCatalogue, it: MarketingItem,
  content: boolean): MarketingRegistryFile[] {
  const r = marketingReadEntry(c, it.id);
  return [{ path: `notes/${marketingRegistryName(it.id)}.md`,
    type: "registry:file",
    target: `docs/marketing/${marketingRegistryName(it.id)}.md`,
    ...(content && r.ok ? { content: r.text } : {}) }];
}

/** One installable item; content is filled for the per-item file. */
export function marketingRegistryItem(c: MarketingCatalogue, it:
  MarketingItem, content = true, colours: readonly string[] =
  MARKETING_REGISTRY_COLOURS): MarketingRegistryItem {
  return { $schema: `${SCHEMA}/registry-item.json`,
    name: marketingRegistryName(it.id),
    type: it.kind === "effect" ? "registry:component" : "registry:file",
    title: it.title, description: it.summary,
    categories: [it.kind, ...it.tags],
    files: it.kind === "effect" ? effectFiles(it, colours, content)
      : noteFile(c, it, content) };
}

/** registry.json: every item, without file contents. */
export function marketingRegistryIndex(c: MarketingCatalogue,
  homepage: string) {
  return { $schema: `${SCHEMA}/registry.json`,
    name: MARKETING_REGISTRY_NAME, homepage,
    items: c.items.map((it) => marketingRegistryItem(c, it, false)) };
}

/** The per-item file for /r/<name>.json, or null when none matches. */
export function marketingRegistryFind(c: MarketingCatalogue,
  name: string): MarketingRegistryItem | null {
  const it = c.items.find((x) => marketingRegistryName(x.id) === name);
  return it ? marketingRegistryItem(c, it) : null;
}
