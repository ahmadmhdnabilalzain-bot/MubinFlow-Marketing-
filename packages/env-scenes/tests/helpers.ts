// Shared by the browser tests: open the real renderer in headless
// Chromium (software WebGL2) and read measured frames back.
import type { Browser, Page } from "playwright-core";
import { bundle, chromiumFound, openPage } from "../live/bundle";
import type { EnvOptions, FamilyId } from "../src/types";

export const has = chromiumFound();
export type Spec = { family: FamilyId; w: number; h: number; dpr?: number;
  options?: EnvOptions; seconds?: number; progress?: number };
export type Shot = { width: number; height: number; triangles: number;
  mean: number; std: number; colours: number; hash: number };
export type Live = { browser: Browser; page: Page };

export async function launch(): Promise<Live> {
  const { browser, page } = await openPage(await bundle());
  return { browser, page };
}

export const shot = (l: Live, s: Spec) => l.page.evaluate((spec) =>
  (globalThis as unknown as { LIVE: { frame: (x: Spec) => Shot } })
    .LIVE.frame(spec), s);
