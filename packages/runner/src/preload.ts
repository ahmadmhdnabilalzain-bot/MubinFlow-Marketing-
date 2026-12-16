// Step-aware preload (LEDGER 4lp): the rule sections that match the
// task's artifact and stage, chosen by code from the knowledge index
// and put in the first message, each labelled by file, so that the
// agent starts with the do's and don'ts of its step.
import type { MarketingTask } from "@payroll/contract";
import { excerpt, type Knowledge, type Section } from "./knowledge";

/** What org/artifacts.json says of the task's artifact. */
export type ArtifactInfo = { name: string; stage: string };

const WORDS = ["rules?", "do'?s", "don'?ts?", "dont", "never",
  "avoid", "ban(ned)?", "must", "minimum", "bar", "checklists?", "gates?",
  "standards?", "guidelines?", "guide", "pre-?handoff", "before", "quality",
  "anti-?patterns?", "mistakes?", "forbidden", "red flags?", "premium"];
const RULE = new RegExp(`\\b(${WORDS.join("|")})\\b`, "i");
const MAX_SECTIONS = 4;
const MAX_CHARS = 5000;

const ruleLike = (s: Section): boolean => !s.path.startsWith("my-role/")
  && (RULE.test(s.heading) || RULE.test(s.path.replace(/[/._-]/g, " ")));

/** The task's artifact entry in the role file: its bullet, to the
 * next bullet of the same level. */
function artifactEntry(k: Knowledge, id: string): Section | undefined {
  for (const s of k.roleOnly()) {
    const at = s.text.indexOf(`\n- \`${id}\`:`);
    if (at < 0) continue;
    const rest = s.text.slice(at + 1);
    const next = rest.slice(2).search(/\n- `/);
    return { ...s, heading: `your entry for ${id}`,
      text: next < 0 ? rest : rest.slice(0, next + 2) };
  }
  return undefined;
}

/** The text to add to the first message, empty when nothing fits. */
export function stepPreload(k: Knowledge, t: MarketingTask,
  art: ArtifactInfo | undefined): string {
  const query = [t.artifact.replace(/-/g, " "), art?.name ?? "",
    art?.stage ?? "", t.step.replace(/-/g, " ")].join(" ");
  const picked: Section[] = [];
  const entry = artifactEntry(k, t.artifact);
  if (entry) picked.push(entry);
  picked.push(...k.rank(query, ruleLike, MAX_SECTIONS));
  const parts: string[] = [];
  let used = 0;
  for (const s of picked) {
    const body = excerpt(s, query).slice(0, 1200);
    const label = `[from ${s.path}:${s.start}-${s.end}${s.heading
      ? ` | ${s.heading}` : ""}]`;
    if (used + body.length > MAX_CHARS) break;
    used += body.length;
    parts.push(`${label}\n${body}`);
  }
  if (parts.length === 0) return "";
  return ["", "Rules and do's and don'ts for this step, chosen by the host "
    + "from your skills. They bind you; `read` the file for the rest:", "",
  ...parts.flatMap((p) => [p, ""])].join("\n");
}
