// CAMeL Tools (NYU Abu Dhabi) on this machine: lexicon spelling of each
// word (hamza, ta marbuta, ya), noun and demonstrative agreement, the
// gender of a counted noun, and the dialect of each line. The Python
// job is py/camel_check.py; the data folder is CAMELTOOLS_DATA. The job
// runs beside the process, which keeps answering, and only so many run
// at once (ARABIC_CAMEL_AT_ONCE, 1): each takes about a gigabyte.
import { spawn } from "node:child_process";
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

let running = 0;
const waiting: (() => void)[] = [];
const atOnce = () => Math.max(1,
  Math.floor(Number(process.env["ARABIC_CAMEL_AT_ONCE"]) || 1));

/** Runs `work` when a place is free; the others wait their turn. */
async function inTurn<T>(work: () => Promise<T>): Promise<T> {
  while (running >= atOnce()) {
    await new Promise<void>((go) => waiting.push(go));
  }
  running += 1;
  try { return await work(); } finally {
    running -= 1;
    waiting.shift()?.();
  }
}

type Ran = { out: string; why?: string };

/** The Python job over `input`; `why` says how it did not finish. */
function runJob(extra: string[], input: string): Promise<Ran> {
  return new Promise((done) => {
    const child = spawn(camelPython(), [JOB, ...extra],
      { timeout: 300_000 });
    let out = "", err = "";
    child.stdout.setEncoding("utf8").on("data", (d) => { out += d; });
    child.stderr.setEncoding("utf8").on("data",
      (d) => { err = (err + d).slice(-300); });
    // a program that ends before it has read says so by its exit
    child.stdin.on("error", () => undefined);
    child.on("error", (e) => done({ out, why: e.message }));
    child.on("close", (code, signal) => done(code === 0 ? { out }
      : { out, why: `exit ${code ?? signal}: ${err}` }));
    child.stdin.end(input);
  });
}

/** `extra` is `["--dialect"]` to add the line-level dialect model,
 * which the vetting showed is too noisy to use (LEDGER 4me note). */
export async function marketingRunCamel(
  lines: readonly MarketingArabicLine[], extra: string[] = [],
): Promise<MarketingToolRun> {
  const input = JSON.stringify(lines.map((l) => ({ id: l.id, ar: l.ar })));
  const r = await inTurn(() => runJob(extra, input));
  if (r.why !== undefined) {
    return { tool: "camel", ran: false, why: r.why };
  }
  try {
    const findings = Out.parse(JSON.parse(r.out)).map(finding);
    return { tool: "camel", ran: true, findings };
  } catch (e) {
    return { tool: "camel", ran: false,
      why: `unreadable answer: ${e instanceof Error ? e.message : e}` };
  }
}
