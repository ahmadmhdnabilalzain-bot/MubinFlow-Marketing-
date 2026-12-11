// A side-by-side sheet for the reviewers: our piece's stills next to
// the stills of the named reference pieces, at the same marks.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { frameAt, probe } from "./ff";
import { MARKS, videoStills } from "./dossier-parts";
import type { PieceDossier, Still } from "./dossier-types";

const LABELS = MARKS.map((t) => t === 0 ? "first frame" : `${t} s`);

async function ours(file: string, dir: string): Promise<Still[]> {
  const p = await probe(file);
  if (!p.isVideo) {
    const dest = path.join(dir, "mark-0.png");
    await frameAt(file, 0, dest);
    return [{ path: dest, t: 0, label: "first frame" }];
  }
  return videoStills(file, [], [], p.durationS ?? 0, dir);
}

const at = (s: Still[], label: string) =>
  s.find((x) => x.label === label)?.path;

/** Writes `compare.md` in `dir` and returns its path. A reference id
 * with no dossier is named in the sheet, not skipped silently. */
export async function compareSheet(ourFile: string, refIds: string[],
  o: { dossiers: PieceDossier[]; dir: string }): Promise<string> {
  mkdirSync(o.dir, { recursive: true });
  const mine = await ours(ourFile, path.join(o.dir, "ours"));
  const refs = refIds.map((id) => ({ id, d: o.dossiers.find((x) =>
    x.reference.postId === id) }));
  const rel = (f?: string) => f ? `![](${path.relative(o.dir, f)})`
    : "(no still)";
  const head = ["mark", "ours", ...refs.map((r) => r.d
    ? `@${r.d.reference.handle} ${r.id}` : `${r.id} (no dossier)`)];
  const rows = LABELS.map((l) => [l, rel(at(mine, l)),
    ...refs.map((r) => rel(r.d && at(r.d.reference.stills, l)))]);
  const line = (c: string[]) => `| ${c.join(" | ")} |`;
  const md = ["# Side by side", "", line(head),
    line(head.map(() => "---")), ...rows.map(line), ""].join("\n");
  const file = path.join(o.dir, "compare.md");
  writeFileSync(file, md);
  return file;
}
