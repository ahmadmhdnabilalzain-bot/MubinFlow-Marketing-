// What a gate, judge or maker must reach before it acts (LEDGER 4ny,
// 4nx): the knowledge pack of its agent, the floor guidelines (with a
// study hash that is current), the visual evidence file and the
// pictures, which are fetched by hash from the references clone when
// they are not on this machine. Any gap throws "references missing:",
// naming each one. Nothing is skipped and no smaller set is used. The
// twin of this is tools/lib/ensure-references.mjs.
import { createHash } from "node:crypto";
import {
  copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { repoRoot } from "../memory/repo-root";
import { marketingLoadFloorGuidelines } from "./floor-guide-write";

export type MarketingReferenceNeeds = {
  /** Agent or shared pack ids: skills/<id>/SKILL.md must exist. */
  pack?: readonly string[];
  /** The written floor guidelines, current with the study. */
  guidelines?: boolean;
  /** org/visual-evidence.json (or MF_VISUAL_EVIDENCE) must read. */
  evidence?: boolean;
  /** Repository paths of pictures; held ones are fetched by hash. */
  pictures?: readonly string[];
  /** Other repository files that must exist and not be empty. */
  files?: readonly string[];
};

export type MarketingReferenceOptions = {
  root?: string; env?: Record<string, string | undefined> };

const DEFAULT_REFS = "/home/user/mubinflow-references";
const LINE = /^([0-9a-f]{64})\s+(\S+)$/;

const sha = (file: string): string => createHash("sha256")
  .update(readFileSync(file)).digest("hex");

/** Entries of every `lab/<dir>/*.sha256` list: path to hash. */
function heldHashes(root: string): Map<string, string> {
  const out = new Map<string, string>();
  const lab = path.join(root, "lab");
  if (!existsSync(lab)) return out;
  for (const d of readdirSync(lab)) {
    const dir = path.join(lab, d);
    if (!statSync(dir).isDirectory()) continue;
    for (const f of readdirSync(dir).filter((n) => n.endsWith(".sha256"))) {
      listEntries(path.posix.join("lab", d), path.join(dir, f), out);
    }
  }
  return out;
}

function listEntries(base: string, file: string, out: Map<string, string>):
  void {
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const m = LINE.exec(raw.trim());
    if (m === null) continue;
    const p = (m[2] as string).startsWith("lab/") ? m[2] as string
      : `${base}/${m[2]}`;
    out.set(path.posix.normalize(p), m[1] as string);
  }
}

/** One picture: on disk and true to its hash, or fetched from the clone
 * by hash. Returns the gap, or null; pushes a path when it fetched. */
function onePicture(p: string, root: string, refs: string,
  held: Map<string, string>, got: string[], lost: string[]): string | null {
  const want = held.get(path.posix.normalize(p));
  const here = path.join(root, p);
  if (existsSync(here)) {
    return want !== undefined && sha(here) !== want
      ? `${p}: hash differs from its list` : null;
  }
  if (want === undefined) return `${p}: not on disk and in no hash list`;
  const from = path.join(refs, p);
  if (!existsSync(path.join(refs, ".git"))) { lost.push(p); return null; }
  if (!existsSync(from)) return `${p}: held, not in the references clone`;
  if (sha(from) !== want) return `${p}: clone copy differs from its hash`;
  mkdirSync(path.dirname(here), { recursive: true });
  copyFileSync(from, here);
  got.push(p);
  return null;
}

function packGaps(ids: readonly string[], root: string): string[] {
  return ids.flatMap((id) => {
    const f = path.join(root, "skills", id, "SKILL.md");
    return existsSync(f) && statSync(f).size > 0 ? []
      : [`pack ${id}: skills/${id}/SKILL.md is missing or empty`];
  });
}

function guidelineGaps(root: string): string[] {
  try { marketingLoadFloorGuidelines(root); return []; } catch (e) {
    return [`guidelines: ${(e as Error).message}`];
  }
}

function evidenceGaps(root: string,
  env: Record<string, string | undefined>): string[] {
  const f = env.MF_VISUAL_EVIDENCE
    ?? path.join(root, "org/visual-evidence.json");
  try { JSON.parse(readFileSync(f, "utf8")); return []; } catch {
    return [`evidence: ${f} is missing or does not read`];
  }
}

/** Pulls any missing held picture, checks hashes, packs, guidelines and
 * evidence. Throws `references missing: ...` naming every gap. Returns
 * the paths fetched. */
export function marketingEnsureReferences(needs: MarketingReferenceNeeds,
  o: MarketingReferenceOptions = {}): string[] {
  const root = o.root ?? repoRoot();
  const env = o.env ?? process.env;
  const refs = env.MF_REFERENCES_DIR || DEFAULT_REFS;
  const gaps = [...packGaps(needs.pack ?? [], root),
    ...(needs.guidelines ? guidelineGaps(root) : []),
    ...(needs.evidence ? evidenceGaps(root, env) : []),
    ...(needs.files ?? []).filter((f) => !existsSync(path.resolve(root, f))
      || statSync(path.resolve(root, f)).size === 0)
      .map((f) => `file ${f}: missing or empty`)];
  const got: string[] = [];
  const pics = needs.pictures ?? [];
  const held = pics.length > 0 ? heldHashes(root) : new Map<string, string>();
  const lost: string[] = [];
  for (const p of new Set(pics)) {
    const g = onePicture(p, root, refs, held, got, lost);
    if (g !== null) gaps.push(g);
  }
  if (lost.length > 0) {
    gaps.push(`no references clone at ${refs}; held pictures not on `
      + `disk: ${lost.join(", ")}`);
  }
  if (gaps.length > 0) {
    throw new Error(`references missing: ${gaps.join("; ")}`);
  }
  return got;
}
