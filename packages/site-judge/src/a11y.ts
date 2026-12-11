// Automated accessibility walk: a task done by keyboard alone, with
// the accessibility tree read at each stop. No person is in the loop.
import type { Browser } from "playwright-core";
import { launch, open } from "./browser";
import { HELPERS } from "./a11y-inpage";
import { motionChecks, staticChecks } from "./a11y-static";
import { doStep } from "./a11y-steps";
import { sweepChecks } from "./a11y-sweep";
import { serve } from "./server";
import type { A11yCheck, A11yReport, Session, Step } from "./a11y-types";

export interface A11yOptions {
  /** A built site folder, or a local address. */
  dir?: string; url?: string; task: Step[]; chromiumArgs?: string[];
}

const DESKTOP = { name: "desktop" as const, width: 1280, height: 800,
  mobile: false };
const where = (u: string): string => u.split("#")[0] ?? u;

async function session(b: Browser, base: string): Promise<Session> {
  const o = await open(b, DESKTOP, "en", {});
  await o.ctx.addInitScript(HELPERS);
  const cdp = await o.ctx.newCDPSession(o.page);
  await cdp.send("DOM.enable"); await cdp.send("Accessibility.enable");
  return { page: o.page, cdp, base };
}

/** Checks for a page the walk has just arrived at. */
async function pageChecks(s: Session): Promise<A11yCheck[]> {
  return [...await staticChecks(s.page), ...await sweepChecks(s)];
}

async function walk(s: Session, task: Step[], pages: Set<string>):
  Promise<A11yCheck[]> {
  const out: A11yCheck[] = [];
  let at = "", ok = true;
  for (let i = 0; i < task.length && ok; i++) {
    const cs = await doStep(s, task[i] as Step, i + 1);
    out.push(...cs);
    ok = cs.every((c) => c.ok || !/^step-\d+$/.test(c.id));
    if (!ok) break;
    if (where(s.page.url()) !== at && s.page.url() !== "about:blank") {
      at = where(s.page.url()); pages.add(s.page.url());
      out.push(...await pageChecks(s));
    }
  }
  const done = ok && out.every((c) => c.ok || !/^step-\d+$/.test(c.id));
  out.push({ id: "task-complete", ok: done, element: "(task)",
    page: s.page.url(), note: done ? `${task.length} steps done by keyboard`
      : "a step could not be done by keyboard" });
  return out;
}

async function reduced(b: Browser, urls: Set<string>):
  Promise<A11yCheck[]> {
  const out: A11yCheck[] = [];
  for (const u of urls) {
    const o = await open(b, DESKTOP, "en", { reduced: true });
    await o.ctx.addInitScript(HELPERS);
    await o.page.goto(u);
    out.push(...await motionChecks(o.page));
    await o.ctx.close();
  }
  return out;
}

export async function a11yWalk(o: A11yOptions): Promise<A11yReport> {
  const srv = o.url ? null : await serve(o.dir ?? ".");
  const base = o.url ?? (srv as { url: string }).url;
  const b = await launch(undefined, o.chromiumArgs ?? []);
  try {
    const s = await session(b, base);
    const pages = new Set<string>();
    const checks = await walk(s, o.task, pages);
    await s.page.context().close();
    checks.push(...await reduced(b, pages));
    return { checks, steps: o.task.length,
      passed: checks.every((c) => c.ok) };
  } finally { await b.close(); await srv?.close(); }
}

/** One line per check: PASS or FAIL, id, element, note. */
export function formatReport(r: A11yReport): string {
  const lines = r.checks.map((c) =>
    `${c.ok ? "PASS" : "FAIL"} ${c.id} ${c.element} - ${c.note}`);
  const bad = r.checks.filter((c) => !c.ok).length;
  return [...lines, `${r.passed ? "PASSED" : "FAILED"}: `
    + `${r.checks.length - bad} pass, ${bad} fail`].join("\n");
}
