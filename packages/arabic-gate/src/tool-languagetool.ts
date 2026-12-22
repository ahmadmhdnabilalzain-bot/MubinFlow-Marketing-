// LanguageTool's Arabic rules, run as a local server (LEDGER 4me): the
// text goes to localhost only. Each line is checked on its own so a
// finding names its line.
import type {
  MarketingArabicFinding, MarketingArabicLine, MarketingToolRun,
} from "./types";

/** The server's port: `LANGUAGETOOL_PORT`, else 8081. */
export const LANGUAGETOOL_URL = "http://127.0.0.1:"
  + `${Number(process.env["LANGUAGETOOL_PORT"]) || 8081}/v2/check`;

/** Rules left off, each shown wrong or only typographic on the
 * vetting set (lab/w-arabic/vet): the number rule reads a masculine
 * noun's sound feminine plural as feminine; the others ask for
 * diacritics, a word-order change, or a different verb mood. */
export const LANGUAGETOOL_OFF = ["number_under_10_feminin",
  "typo_000_tanwin_nasb2", "grammar_0011_notjazem_lam_nafia",
  "AR_DIACRITICS_REPLACE", "syntax_125_mobtadaa_nakira_5"];

type Match = { message: string; offset: number; length: number;
  replacements?: { value: string }[]; rule?: { id?: string } };

export async function marketingRunLanguageTool(
  lines: readonly MarketingArabicLine[], url = LANGUAGETOOL_URL,
): Promise<MarketingToolRun> {
  const findings: MarketingArabicFinding[] = [];
  try {
    for (const l of lines) {
      const res = await fetch(url, { method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ language: "ar", text: l.ar,
          disabledRules: LANGUAGETOOL_OFF.join(",") }),
        signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`LanguageTool answered ${res.status}`);
      const body = (await res.json()) as { matches?: Match[] };
      for (const m of body.matches ?? []) {
        // The Arabic rules do not judge a Latin word or a placeholder.
        if (!/[\u0621-\u064A]/u.test(l.ar.slice(m.offset,
          m.offset + m.length))) continue;
        const fix = m.replacements?.[0]?.value;
        findings.push({ source: "languagetool", line: l.id,
          excerpt: l.ar.slice(m.offset, m.offset + m.length),
          message: `${m.rule?.id ?? "rule"}: ${m.message}`,
          ...(fix ? { fix } : {}) });
      }
    }
  } catch (e) {
    return { tool: "languagetool", ran: false,
      why: e instanceof Error ? e.message : String(e) };
  }
  return { tool: "languagetool", ran: true, findings };
}
