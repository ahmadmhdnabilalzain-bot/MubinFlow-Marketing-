// An llms.txt read as its proposal says. Source, read 2026-12-10:
// llmstxt.org (v2.1): an optional byte-order mark; an H1 naming the
// site, the only required part; then a blockquote summary; an optional
// `Base URL:` line; free blocks (H1 and H2 reserved); then sections
// opened by H2, each holding a list whose items are a markdown link,
// then optionally `:` and notes. The file may sit at the root or at a
// path. It is a proposal, not a standard: a missing file is a note.
export type LlmsLink = { name: string; address: string;
  notes: string | null };
export type LlmsSection = { title: string; links: LlmsLink[] };
export type Llms = { title: string | null; summary: string | null;
  baseUrl: string | null; sections: LlmsSection[]; problems: string[] };

const ITEM = /^\s*[-*+]\s+\[([^\]]+)\]\(([^)\s]+)\)\s*(?::\s*(.*))?$/;

/** Parses and checks one llms.txt text. */
export function parseLlms(text: string): Llms {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  const o: Llms = { title: null, summary: null, baseUrl: null,
    sections: [], problems: [] };
  let sec: LlmsSection | null = null;
  let fence = false;
  for (const l of lines) {
    if (/^\s*```/.test(l)) { fence = !fence; continue; }
    if (fence) continue;
    const h1 = /^#\s+(.+)$/.exec(l);
    const h2 = /^##\s+(.+)$/.exec(l);
    if (h1 !== null) { if (o.title === null) o.title = h1[1]!.trim();
      else o.problems.push("more than one H1 (H1 is reserved)"); }
    else if (h2 !== null) {
      sec = { title: h2[1]!.trim(), links: [] };
      o.sections.push(sec);
    } else if (/^>\s*\S/.test(l) && sec === null && o.summary === null) {
      o.summary = l.replace(/^>\s*/, "").trim();
    } else if (/^Base URL:\s*\S+/i.test(l) && sec === null) {
      o.baseUrl = l.replace(/^Base URL:\s*/i, "").trim();
    } else if (sec !== null) {
      const m = ITEM.exec(l);
      if (m !== null) sec.links.push({ name: m[1]!, address: m[2]!,
        notes: m[3]?.trim() || null });
      else if (/^\s*[-*+]\s+\S/.test(l)) o.problems.push(
        `in "${sec.title}": a list item is not [name](url): ${l.trim()
          .slice(0, 60)}`);
    }
  }
  if (o.title === null) o.problems.push("no H1: the one required part");
  if (o.summary === null) o.problems.push("no summary blockquote (advised)");
  return o;
}
