// The hand-over files of the keyword themes and content briefs (S10,
// S11): themes.en.md, themes.ar.md and themes.json. Headings and
// labels are store lines in each file's language; a held one is English
// in both until its Arabic passes the gate (4me, 5bf).
import { marketingClientLine } from "@payroll/contract";
import type { Term, Theme, ThemeSet } from "./search-themes";

type L = "en" | "ar";

const cell = (t: Term, l: L) => (t[l] ?? "-").replace(/\|/g,
  "/");

function table(terms: Term[], langs: readonly L[]): string[] {
  const row = (xs: string[]) => `| ${xs.join(" | ")} |`;
  return [row(langs.map((l) => l.toUpperCase())),
    row(langs.map(() => "---")),
    ...terms.map((t) => row(langs.map((l) => cell(t, l)))), ""];
}

const label = (id: string, l: L) =>
  marketingClientLine(`search.themes.${id}`)[l];

function briefLines(t: Theme, l: L): string[] {
  const b = t.brief;
  const page = b.target.kind === "existing" ? b.target.url
    : label("newPage", l);
  const out = [`- ${label("page", l)}: ${page}`,
    `- ${label("headTerm", l)}: ${b.head[l] ?? "-"}`];
  if (b.areas.length > 0) {
    out.push(`- ${marketingClientLine("search.pages.title")[l]}: `
      + b.areas.map((a) => a[l]).join("; "));
  }
  for (const g of b.goals) out.push(`- ${g.title[l]}: ${g.fix[l]}`);
  for (const x of b.issues) out.push(`- ${label("audit", l)}: ${x.title[l]}`);
  return [...out, ""];
}

function sheet(s: ThemeSet, l: L, langs: readonly L[]): string {
  const head = [`# ${label("title", l)}`, "",
    `${s.site} · ${s.at}`, "", label("noVolume", l), ""];
  if (s.themes.length === 0) {
    return [...head, `${label("none", l)}: ${s.note}`, ""].join("\n");
  }
  // said in the client's own words, so it is not translated here
  if (s.writeFor) head.push(`## ${label("writeFor", l)}`, "", ...s.writeFor
    .map((x) => `- ${x}`), "");
  const body = s.themes.flatMap((t) => [`## ${t.title[l]}`, "",
    `${label("basis", l)}: ${t.basis}`, "", ...table(t.terms, langs),
    `### ${label("brief", l)}`, "",
    ...briefLines(t, l)]);
  return [...head, ...body].join("\n");
}

/** The pack's theme files; none when the order made no themes. */
export function themeFiles(s: ThemeSet | undefined,
  langs: readonly L[]): Record<string, string> {
  if (!s || s.themes.length === 0) return {};
  return { ...Object.fromEntries(langs.map((l) =>
    [`themes/themes.${l}.md`, sheet(s, l, langs)])),
    "themes/themes.json": JSON.stringify(s, null, 2) + "\n" };
}
