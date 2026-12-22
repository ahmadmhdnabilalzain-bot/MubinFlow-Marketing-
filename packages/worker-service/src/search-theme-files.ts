// The hand-over files of the keyword themes and content briefs (S10,
// S11): themes.en.md, themes.ar.md and themes.json. The words that
// have Arabic are store lines; a label the store has no Arabic for
// stays English in both files until the store holds it (4me).
import {
  MARKETING_POSITIONING_RULE, marketingClientLine,
} from "@payroll/contract";
import type { Term, Theme, ThemeSet } from "./search-themes";

const NO_VOLUME = "No volume data: these are words people may type, "
  + "read from your pages, your areas and the sector. No search volume, "
  + "rank or difficulty was measured, and none is claimed.";

const cell = (t: Term, l: "en" | "ar") => (t[l] ?? "-").replace(/\|/g,
  "/");

function table(terms: Term[]): string[] {
  return ["| EN | AR |", "| --- | --- |", ...terms.map((t) =>
    `| ${cell(t, "en")} | ${cell(t, "ar")} |`), ""];
}

function briefLines(t: Theme, l: "en" | "ar"): string[] {
  const b = t.brief;
  const page = b.target.kind === "existing" ? b.target.url
    : "new page";
  const out = [`- Page: ${page}`, `- Head term: ${b.head[l] ?? "-"}`];
  if (b.areas.length > 0) {
    out.push(`- ${marketingClientLine("search.pages.title")[l]}: `
      + b.areas.map((a) => a[l]).join("; "));
  }
  for (const g of b.goals) out.push(`- ${g.title[l]}: ${g.fix[l]}`);
  for (const x of b.issues) out.push(`- Audit: ${x.title[l]}`);
  return [...out, ""];
}

function sheet(s: ThemeSet, l: "en" | "ar"): string {
  const head = ["# Keyword themes and content briefs", "",
    `${s.site} · ${s.at}`, "", NO_VOLUME, ""];
  if (s.themes.length === 0) return [...head, `No themes: ${s.note}`, ""]
    .join("\n");
  // said in the client's own words, so it is not translated here
  if (s.writeFor) head.push("## Write for", "", ...s.writeFor
    .map((x) => `- ${x}`), "", MARKETING_POSITIONING_RULE, "");
  const body = s.themes.flatMap((t) => [`## ${t.title[l]}`, "",
    `Basis: ${t.basis}`, "", ...table(t.terms), "### Brief", "",
    ...briefLines(t, l)]);
  return [...head, ...body].join("\n");
}

/** The pack's theme files; none when the order made no themes. */
export function themeFiles(s: ThemeSet | undefined):
Record<string, string> {
  if (!s || s.themes.length === 0) return {};
  return { "themes/themes.en.md": sheet(s, "en"),
    "themes/themes.ar.md": sheet(s, "ar"),
    "themes/themes.json": JSON.stringify(s, null, 2) + "\n" };
}
