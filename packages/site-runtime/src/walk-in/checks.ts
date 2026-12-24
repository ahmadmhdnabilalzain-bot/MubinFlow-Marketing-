// What must hold at the end of a walk and on the way back, asked of a
// running browser. Any site built with the walk-in can run these.
import type { Page } from "playwright-core";

const state = () => {
  const img = document.querySelector<HTMLImageElement>(
    "img[data-walk-screen]");
  const back = document.querySelector<HTMLElement>("[data-walk-back]");
  return {
    soft: !img || img.naturalWidth <
      img.clientWidth * devicePixelRatio * 0.95,
    back: !!back && back.getBoundingClientRect().width > 0,
  };
};

async function trapped(page: Page): Promise<boolean> {
  const where = () => page.evaluate(() => {
    const el = document.activeElement;
    return el ? [...document.querySelectorAll("*")].indexOf(el) : -1;
  });
  const first = await where();
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("Tab");
    if (await where() !== first) return false;
  }
  return true;
}

/** Faults of the product page a walk has ended on. */
export async function arrivalFaults(page: Page): Promise<string[]> {
  const now = await page.evaluate(state);
  const faults: string[] = [];
  if (now.soft) faults.push("the picture is soft");
  if (!now.back) faults.push("there is no way back");
  if (await trapped(page)) faults.push("the keyboard is trapped");
  return faults;
}
