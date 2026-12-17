// Hunspell with the Ayaspell Arabic dictionary (package hunspell-ar),
// run on this machine: no text leaves it. Pipe mode (-a) answers each
// input line in order, so a finding names its line.
import { spawnSync } from "node:child_process";
import type {
  MarketingArabicFinding, MarketingArabicLine, MarketingToolRun,
} from "./types";

export const HUNSPELL_DICT = "ar";

/** The `&` and `#` answers of one input line's reply. */
export function hunspellMisses(reply: string): { word: string;
  fix?: string }[] {
  const out: { word: string; fix?: string }[] = [];
  for (const l of reply.split("\n")) {
    const m = /^(?:&\s+(\S+)\s+\d+\s+\d+:\s*(.*)|#\s+(\S+)\s+\d+)$/u.exec(l);
    if (!m) continue;
    const fix = m[2]?.split(",")[0]?.trim();
    out.push({ word: (m[1] ?? m[3])!, ...(fix ? { fix } : {}) });
  }
  return out;
}

export function marketingRunHunspell(
  lines: readonly MarketingArabicLine[],
): MarketingToolRun {
  const input = lines.map((l) => l.ar.replace(/[\r\n]+/g, " ")).join("\n")
    + "\n";
  const r = spawnSync("hunspell", ["-d", HUNSPELL_DICT, "-i", "UTF-8", "-a"],
    { input, encoding: "utf8", timeout: 60_000 });
  if (r.error || r.status !== 0) {
    return { tool: "hunspell", ran: false,
      why: r.error?.message ?? `exit ${r.status}: ${r.stderr.slice(-200)}` };
  }
  // The reply starts with a banner line, then one block per input line,
  // each ended by an empty line.
  const blocks = r.stdout.split("\n").slice(1).join("\n").split("\n\n");
  const findings: MarketingArabicFinding[] = [];
  lines.forEach((l, i) => {
    for (const m of hunspellMisses(blocks[i] ?? "")) {
      findings.push({ source: "hunspell", line: l.id, excerpt: m.word,
        message: "not in the Arabic spelling dictionary",
        ...(m.fix ? { fix: m.fix } : {}) });
    }
  });
  return { tool: "hunspell", ran: true, findings };
}
