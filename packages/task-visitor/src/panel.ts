// The panel: N visitors, each in its own browser context and model
// session, blind to the others. A task passes at the pass line.
import { chromium } from "playwright-core";
import type { ModelSession } from "@payroll/marketing-runner";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "./server";
import type { PanelResult, Post, Task, VisitorResult } from "./types";
import { runVisitor } from "./visitor";

export type PanelOptions = { session: ModelSession; model: string;
  task: Task; out: string; dir?: string; url?: string;
  n?: number; passLine?: number; maxSteps?: number; maxSeconds?: number;
  chromium?: string };

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s[Math.floor((s.length - 1) / 2)]!;
};

/** Pass line 4 of 5 by default; for other sizes, four fifths. */
export const defaultLine = (n: number) => Math.ceil(n * 0.8);

export function summarise(v: VisitorResult[], passLine: number):
  PanelResult {
  const passes = v.filter((x) => x.passed).length;
  return { passed: passes >= passLine, passes, n: v.length, passLine,
    medianSteps: median(v.filter((x) => x.passed).map((x) => x.steps)),
    medianMs: median(v.filter((x) => x.passed).map((x) => x.ms)),
    wrongTurns: v.reduce((a, x) => a + x.wrongTurns, 0),
    stalls: v.flatMap((x) => x.stall ? [x.stall] : []), visitors: v };
}

export async function runPanel(o: PanelOptions): Promise<PanelResult> {
  const n = o.n ?? 5;
  if (!o.dir && !o.url) throw new Error("give a build folder or a URL");
  if (o.task.goal.kind === "form" && !o.dir) {
    throw new Error("a form goal needs a build folder: the form is "
      + "sent to the local fixture");
  }
  const exe = o.chromium ?? findChromium();
  if (!exe) throw new Error("no Chromium found");
  const served = o.dir ? await serve(o.dir) : undefined;
  const posts: Post[] = served?.posts ?? [];
  const base = served?.url ?? o.url!;
  const browser = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox"] });
  try {
    const run = (i: number) => runVisitor({ id: `v${i + 1}`,
      session: o.session, model: o.model, browser, base, task: o.task,
      posts, out: o.out, maxSteps: o.maxSteps ?? 12,
      maxSeconds: o.maxSeconds ?? 180 });
    const all = await Promise.all(Array.from({ length: n }, (_, i) =>
      run(i)));
    return summarise(all, o.passLine ?? defaultLine(n));
  } finally {
    await browser.close();
    await served?.close();
  }
}
