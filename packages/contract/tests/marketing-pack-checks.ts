import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MARKETING_ARTIFACTS,
  MARKETING_REGISTRY,
  type MarketingEntry,
} from "../src";
import { loadRawFixture } from "./marketing-fixture";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const FRAME = ["Open items", "Hand-off"];

/**
 * Artifact ids whose template or example does not yet meet the template
 * and example tests, because the pack still has to be fixed. The list
 * can only shrink: a test fails when an id on it would now pass.
 */
export const MARKETING_PENDING_PACK_FIX: readonly string[] = [];

const PACKS = JSON.parse(readFileSync(join(ROOT, "org", "packs.json"),
  "utf8")).packs as Record<string,
    { awaitingPack?: boolean; heldBy?: string }>;

/** Artifact ids whose maker's pack is not written yet: the template and
 * the example come with that pack (org/packs.json `awaitingPack`). */
export const MARKETING_AWAITING_PACK: readonly string[] =
  MARKETING_ARTIFACTS.filter((a) => PACKS[a.producer]?.awaitingPack === true)
    .map((a) => a.id);

export const entryOf = (id: string) =>
  (MARKETING_REGISTRY as Record<string, MarketingEntry>)[id] as
    MarketingEntry;

export const producerOf = (id: string) =>
  MARKETING_ARTIFACTS.find((a) => a.id === id)?.producer as string;

/** The pack that holds the maker's template: its own, else a shared
 * pack marked `heldBy` the maker. */
export const packOf = (id: string) => {
  const maker = producerOf(id);
  const held = Object.keys(PACKS).filter((p) => PACKS[p]?.heldBy === maker);
  return [maker, ...held].find((p) => existsSync(join(ROOT, "skills", p,
    "templates", `${id}.md`))) ?? maker;
};

const FENCE = /^```[^\n]*\n([\s\S]*?)^```/gm;

/** Text outside every fenced block. */
export function outsideFences(text: string): string {
  return text.replace(FENCE, "");
}

function headingsOf(text: string): string[] {
  return [...text.matchAll(/^## (.+?)\s*$/gm)]
    .map((m) => m[1] as string).filter((h) => !FRAME.includes(h));
}

/** The fenced block that holds the title line `# Name (`id`)`. */
export function titleBlock(text: string, id: string): string | undefined {
  const title = new RegExp("^# .*\\(`" + id + "`\\)", "m");
  return [...text.matchAll(FENCE)].map((m) => m[1] as string)
    .find((b) => title.test(b));
}

/** What is wrong between a template and the registered entry. */
export function templateProblems(
  id: string, entry: MarketingEntry = entryOf(id), source?: string,
): string[] {
  const path = join(ROOT, "skills", packOf(id), "templates", `${id}.md`);
  const block = titleBlock(source ?? readFileSync(path, "utf8"), id);
  if (block === undefined) return ["no fenced block holds the title line"];
  const { sections, header, schema } = entry;
  const bodyKeys = Object.keys((schema as any).shape.body.shape);
  const out: string[] = [];
  for (const h of headingsOf(block)) {
    if (!(h in sections)) out.push(`heading "${h}" is not in sections`);
  }
  const values = Object.values(sections);
  for (const v of values) {
    if (!bodyKeys.includes(v)) out.push(`section key ${v} is not in the body`);
  }
  for (const k of bodyKeys) {
    if (!values.includes(k) && !header.includes(k)) {
      out.push(`body key ${k} is neither a section nor a header key`);
    }
  }
  return out;
}

const empty = (v: unknown) => v === undefined || v === null || v === ""
  || (Array.isArray(v) && v.length === 0)
  || (typeof v === "object" && v !== null && !Array.isArray(v)
    && Object.keys(v).length === 0);

/** What is wrong between the fixture, its example and the entry. */
export function exampleProblems(
  id: string, raw: Record<string, any> = loadRawFixture(id),
  source?: string, entry: MarketingEntry = entryOf(id),
): string[] {
  const from = raw["_from"] as string | undefined;
  if (!from) return ["the fixture does not name its source in _from"];
  const dir = `skills/${packOf(id)}/examples/`;
  if (!from.startsWith(dir)) return [`_from is not under ${dir}`];
  if (source === undefined && !existsSync(join(ROOT, from))) {
    return [`${from} does not exist`];
  }
  const file = source ?? readFileSync(join(ROOT, from), "utf8");
  const text = outsideFences(file);
  const { sections } = entry;
  const out: string[] = [];
  for (const h of headingsOf(text)) {
    const key = (sections as Record<string, string>)[h];
    if (key === undefined) out.push(`heading "${h}" is not in sections`);
    else if (empty((raw["body"] as any)?.[key])) {
      out.push(`body.${key} is empty for "${h}"`);
    }
  }
  return out;
}
