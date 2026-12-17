// What the code holds true of a guide an agent drafts (LEDGER 4mb):
// nothing is invented, so a step with no cited page is refused, a page
// not read is not cited, every step has its picture slot and both
// languages, and the exact record values reach the client. What the
// pages actually say is the second agent's check, not the code's.
import { MarketingGuideDraft } from "@payroll/contract";

/** A help page as read: its address and its text. */
export type GuidePage = { url: string; text: string };

const KNOWN = new Set(["domain", "type", "name", "value", "ttl"]);
const FILLED = ["{type}", "{name}", "{value}"];
const MIN_PAGE = 200;

const holes = (t: string) => [...t.matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1] as string).filter((h) => !KNOWN.has(h));

/** Why this draft is not acceptable; [] when it is. `id` is the
 * provider's id the guide must carry. */
export function marketingGuideProblems(
  draft: unknown, id: string, read: readonly GuidePage[],
): string[] {
  const p = MarketingGuideDraft.safeParse(draft);
  if (!p.success) return p.error.issues.slice(0, 4).map((i) =>
    `the guide is not the asked shape: ${i.path.join(".")} ${i.message}`);
  const g = p.data;
  const out: string[] = [];
  if (g.id !== id) out.push(`the guide's id must be ${id}`);
  if (g.checked) out.push("only the host marks a guide checked");
  if (g.steps.length < 3) out.push("a guide has at least 3 steps");
  if (g.sources.length === 0) out.push("a guide cites at least one page");
  g.sources.forEach((s, i) => {
    const page = read.find((r) => r.url === s.url);
    if (!s.url.startsWith("https://")) out.push(`source ${i} is not https`);
    else if (!page) out.push(`source ${i} was not read: ${s.url}`);
    else if (page.text.trim().length < MIN_PAGE) {
      out.push(`source ${i} has no readable help text: ${s.url}`);
    }
  });
  for (const s of g.steps) {
    if (g.sources[s.source] === undefined) {
      out.push(`step ${s.id} cites no page of the guide's sources`);
    }
    if (s.text.ar.trim() === "") out.push(`step ${s.id} has no Arabic`);
    const bad = [...holes(s.text.en), ...holes(s.text.ar)];
    if (bad.length) out.push(`step ${s.id}: unknown {${bad[0]}}`);
  }
  const rec = g.steps.filter((s) => s.each);
  const whole = rec.some((s) => FILLED.every((f) => s.text.en.includes(f)
    && s.text.ar.includes(f)));
  if (!whole) out.push("a repeated step carries {type}, {name} and "
    + "{value}, in English and in Arabic");
  return out;
}
