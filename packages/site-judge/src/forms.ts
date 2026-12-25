import { join } from "node:path";
import type { Browser } from "playwright-core";
import { DESK } from "../../contract/src/site-widths.mjs";
import { open } from "./browser";
import { withLang } from "./run";
import type { FormCheck, Viewport } from "./types";

const DESKTOP: Viewport = { name: "desktop", width: DESK, height: 900,
  mobile: false };

/** Reduced motion: nothing should still be animating after load. */
export async function reducedMotion(b: Browser, base: string, out: string):
  Promise<FormCheck> {
  const op = await open(b, DESKTOP, "en", { reduced: true });
  await op.page.goto(base);
  await op.page.waitForTimeout(1200);
  const running = await op.page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === "running"
      && a.effect?.getComputedTiming().iterations === Infinity).length);
  const shot = join(out, "form-reduced-motion.png");
  await op.page.screenshot({ path: shot });
  await op.ctx.close();
  return { id: "reduced-motion", ok: running === 0, shot,
    note: running === 0 ? "no endless animation running"
      : `${running} endless animation(s) still running` };
}

/** No WebGL: the page must still render, with no uncaught error. */
export async function noWebGL(b: Browser, base: string, out: string):
  Promise<FormCheck> {
  const op = await open(b, DESKTOP, "en", { noGL: true });
  await op.page.goto(withLang(base, "en", "lang"));
  await op.page.waitForTimeout(1200);
  const text = await op.page.evaluate(() =>
    document.body.innerText.trim().length);
  const shot = join(out, "form-no-webgl.png");
  await op.page.screenshot({ path: shot });
  await op.ctx.close();
  const ok = text > 20 && op.errors.length === 0;
  return { id: "no-webgl", ok, shot, note: ok
    ? "page readable without WebGL, no errors"
    : `text ${text} chars, errors: ${op.errors.slice(0, 3).join(" | ")}` };
}
