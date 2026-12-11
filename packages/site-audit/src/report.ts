// audit.md: findings ranked by impact, each with its evidence (URL,
// element, number) and the pack that owns the fix. Page text in the
// evidence is data: cleaned, cut short and set in code spans.
import { DATA_NOTE } from "../../web-read/src/types";
import type { Audit, Finding, Measured } from "./types";

const code = (s: string) => "`" + s.replace(/[`\r\n|]+/g, " ") + "`";

function evidence(f: Finding): string[] {
  const rows = f.evidence.map((e) => `  - ${code(e.url)}`
    + (e.element ? ` · ${code(e.element)}` : "")
    + (e.value ? ` · ${code(e.value)}` : ""));
  if (f.count > f.evidence.length) rows.push(
    `  - … and ${f.count - f.evidence.length} more`);
  return rows;
}

function finding(f: Finding, i: number): string {
  return [`### ${i + 1}. ${f.title}`, "",
    `Impact **${f.level}** · owner \`${f.owner}\` · ${f.count} found`, "",
    `Fix: ${f.fix}`, "", "Evidence:", ...evidence(f), ""].join("\n");
}

function table(ms: Measured[]): string {
  if (ms.length === 0) return "_No browser runs._\n";
  const rows = ms.map((m) => `| ${code(m.page)} | ${m.kind} | ${m.locale} | `
    + `${m.numbers.lcpMs ?? "-"} | ${m.numbers.cls} | `
    + `${m.numbers.inpWorstMs ?? "-"} | `
    + `${(m.numbers.totalBytes / 1048576).toFixed(2)} | `
    + `${m.kind === "desktop" ? m.numbers.fpsMean : "-"} |`);
  return ["| Page | Run | Lang | LCP ms | CLS | INP ms | MB | fps |",
    "|---|---|---|---|---|---|---|---|", ...rows, ""].join("\n");
}

function arabic(a: Audit): string {
  const r = a.arabic;
  const rows = r.pages.map((p) => `- ${code(p.url)} · lang `
    + `${code(p.lang ?? "none")} · dir ${code(p.dir ?? "none")} · digits `
    + `Latin ${p.digits.latin}, Arabic-Indic ${p.digits.arabic}`
    + (p.browser ? ` · rtl ${p.browser.dirRtl}, nav mirrored `
      + `${p.browser.navMirrored}` : ""));
  return [`Arabic pages found: **${r.exists ? "yes" : "no"}** · linked from `
    + `the home page: **${r.linked ? "yes" : "no"}**`, "", ...rows, "",
  `**${r.note}**`, ""].join("\n");
}

/** The audit as a page a person can act on. */
export function report(a: Audit): string {
  const lines = ["# Website audit", "", `> ${DATA_NOTE}`, "",
    `Site: ${code(a.start)} · read ${a.when} · ${a.pages.length} pages, `
    + `${a.requests} requests (one a second to a host, robots.txt kept).`,
    "", "A reading of one visit as a visitor; it does not say the site is "
    + "compliant or accepted by any search engine.", "",
    "## Findings, most important first", ""];
  if (a.findings.length === 0) lines.push("_Nothing found._", "");
  a.findings.forEach((f, i) => lines.push(finding(f, i)));
  lines.push("## Browser numbers", "", table(a.measured),
    "Frame rate is software-rendered: read it as a comparison.", "",
    "## Arabic", "", arabic(a), "## Pages read", "",
    ...a.pages.map((p) => `- ${p.status} ${code(p.url)} ${p.title
      ? "· " + code(p.title.slice(0, 80)) : ""}`), "");
  if (a.skipped.length > 0) lines.push("## Not read", "",
    ...a.skipped.slice(0, 40).map((s) => `- ${code(s.url)}: ${s.why}`), "");
  if (a.notes.length > 0) lines.push("## Notes", "",
    ...a.notes.map((n) => `- ${n}`), "");
  return lines.join("\n");
}
