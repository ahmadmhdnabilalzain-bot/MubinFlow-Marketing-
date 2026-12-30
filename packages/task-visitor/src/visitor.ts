// One blind visitor: a model session given only a task in words and
// what a visitor sees, answering one action at a time.
import path from "node:path";
import type { Browser } from "playwright-core";
import type { ModelSession, RunLimits, SessionEnd }
  from "@payroll/marketing-runner";
import { perform } from "./act";
import { reached } from "./goal";
import { describe, look } from "./observe";
import { ACT_SCHEMA, firstMessage, SYSTEM } from "./prompt";
import { ActionSchema, type Post, type Step, type Task, type VisitorResult }
  from "./types";

const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//;

export type VisitorOptions = { id: string; session: ModelSession;
  model: string; browser: Browser; base: string; task: Task;
  posts: Post[]; out: string; maxSteps: number; maxSeconds: number };

/** Runs one visitor to its end; never throws. */
export async function runVisitor(o: VisitorOptions):
  Promise<VisitorResult> {
  const t0 = Date.now();
  const ctx = await o.browser.newContext({
    viewport: { width: 1280, height: 800 }, locale: "en-GB",
    extraHTTPHeaders: { "x-visitor": o.id } });
  await ctx.route("**/*", (r) => LOCAL.test(r.request().url())
    || r.request().url().startsWith("data:") ? r.continue() : r.abort());
  const page = await ctx.newPage();
  const log: Step[] = [];
  const seenUrls = new Set<string>();
  let ended: VisitorResult["ended"] | undefined;
  let why = "";
  let end: SessionEnd | undefined;
  try {
    await page.goto(new URL(o.task.startPath ?? "/", o.base).href);
    seenUrls.add(page.url());
    const dispatch = async (name: string, input: unknown) => {
      if (name !== "act" || ended) {
        return { text: "The task is over.", images: [] };
      }
      const n = log.length + 1;
      const t = Date.now();
      const from = page.url();
      const p = ActionSchema.safeParse(input);
      const done = p.success ? await perform(page, p.data)
        : { ok: false, note: "that was not an allowed action" };
      const url = page.url();
      const back = done.ok && url !== from && seenUrls.has(url);
      seenUrls.add(url);
      log.push({ n, action: input, ok: done.ok, note: done.note, url,
        wrong: !done.ok || back, ms: Date.now() - t });
      if (p.success && p.data.do === "give_up") {
        ended = "gave-up"; why = p.data.reason;
        return { text: "Noted.", images: [] };
      }
      if (await reached(o.task.goal, page, o.posts, o.id)) {
        ended = "goal";
        return { text: "The task is complete.", images: [] };
      }
      if (n >= o.maxSteps) {
        ended = "limit"; why = "step limit reached";
        return { text: "You are out of steps.", images: [] };
      }
      const shot = path.join(o.out, o.id, `step-${n}.png`);
      await page.screenshot({ path: shot }).catch(() => undefined);
      return { text: `${done.note}\n\n${describe(await look(page))}`,
        images: [{ path: shot, mediaType: "image/png" }] };
    };
<<<<<<< HEAD
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), o.maxSeconds * 1000);
||||||| merged common ancestors
    const ctl = new AbortController();
=======
>>>>>>> origin/claude/w-fourth-join
    const limits: RunLimits = { maxTurns: o.maxSteps + 3,
      maxSeconds: o.maxSeconds, maxCostMicros: 2_000_000 };
    end = await o.session.run({ system: SYSTEM, model: o.model, limits,
      first: firstMessage(o.task.words, describe(await look(page))),
<<<<<<< HEAD
      native: [], signal: ctl.signal, emit: () => {}, dispatch,
||||||| merged common ancestors
      native: [], signal: ctl.signal, emit: () => quiet.heard(), dispatch,
=======
      native: [], signal: new AbortController().signal,
      emit: () => {}, dispatch,
>>>>>>> origin/claude/w-fourth-join
      tools: [{ name: "act", inputSchema: ACT_SCHEMA,
<<<<<<< HEAD
        description: "Takes one action on the page." }] })
      .finally(() => clearTimeout(timer));
||||||| merged common ancestors
        description: "Takes one action on the page." }] })
      .finally(() => quiet.done());
=======
        description: "Takes one action on the page." }] });
>>>>>>> origin/claude/w-fourth-join
  } catch (e) {
    ended = "error"; why = e instanceof Error ? e.message : "failed";
  }
  if (!ended) {
    ended = end?.reason === "error" ? "error" : "stopped";
    why = end?.error ?? `the visitor stopped acting (${end?.reason})`;
  }
  const last = log[log.length - 1];
  const url = page.url();
  await ctx.close().catch(() => undefined);
  const passed = ended === "goal";
  return { id: o.id, passed, steps: log.length,
    wrongTurns: log.filter((s) => s.wrong).length, ms: Date.now() - t0,
    ended, log, costMicros: end?.costMicros ?? 0,
    ...(passed ? {} : { stall: { step: log.length, url, reason: why,
      lastAction: last?.action ?? null } }) };
}
