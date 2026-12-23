// Shared by the browser tests: the real renderer in headless Chromium
// (software WebGL2), driven through the same page code as the live run.
import type { Browser, Page } from "playwright-core";
import { assemble, parseReply, type AssembledPass, type CheckResult,
  type Checker, type ShaderBrief } from "../src";
import { REPLIES } from "../recordings/replies";
import { bundle, chromiumFound, openPage } from "../live/bundle";

export const has = chromiumFound();
export type Live = { browser: Browser; page: Page; check: Checker };

type Over = { w?: number; h?: number; values?: Record<string, number> };

const call = <T,>(page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;

export async function launch(): Promise<Live> {
  const { browser, page } = await openPage(await bundle());
  const check: Checker = (passes, brief) => inspect(page, passes, brief);
  return { browser, page, check };
}

const spec = (passes: AssembledPass[], b: ShaderBrief, o: Over = {}) =>
  ({ passes, controls: b.controls, w: o.w ?? 320, h: o.h ?? 180,
    colours: b.colours, values: o.values ?? {} });

export const inspect = (page: Page, passes: AssembledPass[],
  b: ShaderBrief, o: Over = {}) =>
  call<CheckResult>(page, "inspect", spec(passes, b, o));

/** A frame at loop fraction f as a PNG data URL ("" if no compile). */
export const png = (page: Page, passes: AssembledPass[], b: ShaderBrief,
  f: number, o: Over = {}) => call<string>(page, "frame",
  spec(passes, b, o), f * Math.PI * 2, "image/png");

export const recorded = (b: ShaderBrief, attempt = 0) =>
  assemble(parseReply(REPLIES[b.id]![attempt]!).passes, b.controls);
