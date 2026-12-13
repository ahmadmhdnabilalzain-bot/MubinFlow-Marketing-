// The visual report: markdown, with a contact sheet of stills per
// post (an ffmpeg tile image) and the findings.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { run } from "./ff";
import type { PieceStudy } from "./piece";
import type { Findings } from "./findings";
import type { Listing } from "./list";
import { directionLines } from "./direction";
import type { PieceDossier } from "./dossier-types";

const COLS = 3;
const MAX_STILLS = 6;

/** One image holding up to six stills of a post. */
export async function contactSheet(p: PieceStudy, dest: string):
Promise<string | null> {
  const f = p.frames.slice(0, MAX_STILLS);
  if (f.length === 0) return null;
  const inputs = f.flatMap((x) => ["-i", x]);
  const scaled = f.map((_, i) => `[${i}:v]scale=240:240:force_original_`
    + `aspect_ratio=decrease,pad=240:240:(ow-iw)/2:(oh-ih)/2[s${i}]`);
  const stack = f.map((_, i) => `[s${i}]`).join("")
    + `concat=n=${f.length}:v=1:a=0,tile=${Math.min(COLS, f.length)}x`
    + `${Math.ceil(f.length / COLS)}`;
  await run("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex",
    `${scaled.join(";")};${stack}`, "-frames:v", "1", dest]);
  return dest;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

/** Plain statement of how many posts the study covers. */
export function studied(l: Listing): string {
  const n = l.posts.length;
  if (l.all) return `all ${n} post${n === 1 ? "" : "s"}`;
  const day = (p: Listing["posts"][number]) => p.takenAt.slice(0, 10);
  const range = n ? ` (from ${day(l.posts[n - 1]!)} to ${day(l.posts[0]!)})`
    : "";
  return `the ${n} most recent posts${range}`;
}

function head(handle: string, role: string, l: Listing, f: Findings) {
  const r = f.rhythm;
  const lines = [`# Instagram study: @${handle} (${role})`, "",
    `Posts studied: ${studied(l)}, read in ${l.pages} pages.`];
  if (l.capped) lines.push("**The safety cap was hit: the list is partial.**");
  if (l.stalled) lines.push("**The source repeated a cursor: stopped.**");
  lines.push("", "## Rhythm", "",
    `- ${r.perWeek.toFixed(1)} posts a week over ${Math.round(r.spanDays)}`
    + ` days; mean gap ${r.meanGapDays.toFixed(1)} days, longest `
    + `${r.longestGapDays.toFixed(1)}`,
    `- ${r.last90Days} posts in the last 90 days`, "", "## Mix", "");
  for (const [k, v] of Object.entries(f.mix)) {
    lines.push(`- ${k}: ${v.count} (${pct(v.share)})`);
  }
  if (f.overused.length) lines.push("",
    `Flagged, used more than a third of the time: ${f.overused.join(", ")}`);
  return lines;
}

function findingLines(f: Findings) {
  const out = ["", "## Repetition", ""];
  out.push(...(f.repeats.length ? f.repeats.map((r) =>
    `- ${r.a} and ${r.b}: near-duplicate ${r.why} (${r.score.toFixed(2)})`)
    : ["- none found"]));
  out.push("", "## Dull posts", "",
    f.dull.length ? f.dull.join(", ") : "none");
  out.push("", "## Faults", "");
  out.push(...(f.faults.length ? f.faults.map((x) =>
    `- ${x.id}: ${x.faults.join(", ")}`) : ["- none found"]));
  const g = f.gaps;
  out.push("", "## Gaps", "", `- kinds not used: ${g.kinds.join(", ")
    || "none"}`, `- topics not mentioned: ${g.topics.join(", ") || "none"}`,
  `- other: ${g.other.join(", ") || "none"}`);
  return out;
}

export interface Account { handle: string; role: "client" | "rival";
  listing: Listing; pieces: PieceStudy[]; findings: Findings;
  dossiers?: PieceDossier[] }

/** The estimated cost of the describe calls this run made. */
export function describeTotal(ds: PieceDossier[]) {
  const paid = ds.filter((d) => !d.cost.cacheHit && d.cost.seconds > 0);
  return { calls: paid.length,
    cached: ds.filter((d) => d.cost.cacheHit).length,
    estimate: paid.reduce((a, d) => a + d.cost.estimate, 0) };
}

function dossierLines(a: Account): string[] {
  const ds = a.dossiers;
  if (!ds) return [];
  const t = describeTotal(ds);
  return ["", "## Dossiers", "",
    `${ds.length} pieces: ${t.calls} described this run, ${t.cached} from `
    + `the cache; estimated describe cost ${t.estimate.toFixed(4)}.`,
  ...directionLines(ds), ""];
}

/** Writes report.md and sheets/<id>.png under `dir`; returns the path. */
export async function writeReport(a: Account, dir: string):
Promise<string> {
  mkdirSync(path.join(dir, "sheets"), { recursive: true });
  const lines = [...head(a.handle, a.role, a.listing, a.findings),
    ...findingLines(a.findings), ...dossierLines(a),
    "", "## Every post", ""];
  for (const p of a.pieces) {
    const sheet = await contactSheet(p,
      path.join(dir, "sheets", `${p.post.id}.png`));
    const m = p.measures;
    lines.push(`### ${p.post.id} (${m.kind}, ${p.post.takenAt.slice(0, 10)})`,
      "", sheet ? `![stills](sheets/${p.post.id}.png)` : "(no stills)", "",
      `- likes ${p.post.likes ?? "n/a"}, comments ${p.post.comments ?? "n/a"}`
      + `, views ${p.post.views ?? "n/a"}`,
      `- ${m.durationS?.toFixed(1) ?? "still"} s, ${m.shots} shots, `
      + `voice ${m.voice}, music ${m.music ? "yes" : "no"}, `
      + `sharpness ${m.sharpness.toFixed(2)}, motion ${m.motion.toFixed(2)}`);
    for (const s of p.shots) if (s.description) {
      lines.push(`  - shot ${s.span.index}: ${s.description}`);
    }
    const dos = a.dossiers?.find((d) => d.reference.postId === p.post.id);
    if (dos) lines.push(`- dossier: [${p.post.id}](${path.relative(dir,
      dos.paths.markdown)})`);
    if (p.faults.length) lines.push(`- faults: ${p.faults.join(", ")}`);
    lines.push("");
  }
  const file = path.join(dir, "report.md");
  writeFileSync(file, lines.join("\n"));
  return file;
}
