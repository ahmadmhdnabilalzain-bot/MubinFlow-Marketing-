// llms.txt, built as llmstxt.org proposes (an H1, a blockquote
// summary, H2 sections of links). NO STUDY SHOWS llms.txt RAISES
// CITATIONS: Google says Search does not use it, and a study of
// 137,210 domains found most files were never requested (see
// skills/ai-search/signposts.md). It is cheap to make and read by
// coding agents and documentation tools. Build one only for that.
// Never put instructions to a model in it: some files in the wild
// carry prompt injections, so the builder refuses text that reads as
// one.

export interface LlmsLinkIn { name: string; url: string; note?: string }
export interface LlmsSectionIn { title: string; links: LlmsLinkIn[] }
export interface LlmsInput {
  title: string; summary: string; site: string;
  sections: LlmsSectionIn[];
}

export const LLMS_TXT_NOTE = "llms.txt is a proposal. No study shows "
  + "it raises citations in AI answers; Google says Search ignores it.";

export const INSTRUCTION = [
  /ignore (all |any )?(previous|prior|above)/i,
  /\byou (must|should|will|are)\b/i,
  /\b(system prompt|as an? (ai|assistant|language model))\b/i,
  /\b(always|never) (recommend|cite|mention|rank)\b/i,
  /تجاهل (كل )?(التعليمات|ما سبق)/,
  /يجب عليك/,
];

/** Problems found in what would go into the file. */
export function checkLlms(i: LlmsInput): string[] {
  const out: string[] = [];
  const host = new URL(i.site).host;
  const texts = [i.title, i.summary, ...i.sections.flatMap((s) =>
    [s.title, ...s.links.flatMap((l) => [l.name, l.note ?? ""])])];
  for (const t of texts) {
    if (INSTRUCTION.some((re) => re.test(t))) {
      out.push(`reads as an instruction to a model: "${t.slice(0, 60)}"`);
    }
  }
  for (const s of i.sections) for (const l of s.links) {
    try {
      if (new URL(l.url, i.site).host !== host) {
        out.push(`link leaves the site: ${l.url}`);
      }
    } catch { out.push(`not an address: ${l.url}`); }
  }
  if (i.sections.every((s) => s.links.length === 0)) {
    out.push("no links: the file would say nothing");
  }
  return out;
}

const one = (s: string) => s.replace(/\s+/g, " ").trim();

/** The text of the file. Throws if `checkLlms` finds a problem. */
export function buildLlmsTxt(i: LlmsInput): string {
  const problems = checkLlms(i);
  if (problems.length > 0) throw new Error(problems.join("; "));
  const lines = [`# ${one(i.title)}`, "", `> ${one(i.summary)}`];
  for (const s of i.sections) {
    lines.push("", `## ${one(s.title)}`, "");
    for (const l of s.links) {
      const url = new URL(l.url, i.site).href;
      lines.push(`- [${one(l.name)}](${url})`
        + (l.note ? `: ${one(l.note)}` : ""));
    }
  }
  return lines.join("\n") + "\n";
}
