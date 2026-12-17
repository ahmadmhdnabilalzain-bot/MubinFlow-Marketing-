// CAMeL Tools (NYU Abu Dhabi) on this machine: lexicon spelling of each
// word (hamza, ta marbuta, ya), noun and demonstrative agreement, the
// gender of a counted noun, and the dialect of each line. The Python
// job is py/camel_check.py; the data folder is CAMELTOOLS_DATA.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type {
  MarketingArabicFinding, MarketingArabicLine, MarketingToolRun,
} from "./types";

const JOB = fileURLToPath(new URL("../py/camel_check.py", import.meta.url));
const Out = z.array(z.strictObject({ line: z.string(),
  excerpt: z.string(), message: z.string(), fix: z.string().optional() }));
type Raw = z.infer<typeof Out>[number];
const finding = (f: Raw): MarketingArabicFinding => ({ source: "camel",
  line: f.line, excerpt: f.excerpt, message: f.message,
  ...(f.fix !== undefined ? { fix: f.fix } : {}) });

/** The Python that has camel-tools: ARABIC_TOOLS_PYTHON, else python3. */
export const camelPython = () => process.env["ARABIC_TOOLS_PYTHON"]
  ?? "python3";

/** `extra` is `["--dialect"]` to add the line-level dialect model,
 * which the vetting showed is too noisy to use (LEDGER 4me note). */
export function marketingRunCamel(
  lines: readonly MarketingArabicLine[], extra: string[] = [],
): MarketingToolRun {
  const r = spawnSync(camelPython(), [JOB, ...extra], { encoding: "utf8",
    input: JSON.stringify(lines.map((l) => ({ id: l.id, ar: l.ar }))),
    timeout: 300_000, maxBuffer: 50_000_000 });
  if (r.error || r.status !== 0) {
    return { tool: "camel", ran: false,
      why: r.error?.message ?? `exit ${r.status}: ${r.stderr.slice(-300)}` };
  }
  try {
    const findings = Out.parse(JSON.parse(r.stdout)).map(finding);
    return { tool: "camel", ran: true, findings };
  } catch (e) {
    return { tool: "camel", ran: false,
      why: `unreadable answer: ${e instanceof Error ? e.message : e}` };
  }
}
