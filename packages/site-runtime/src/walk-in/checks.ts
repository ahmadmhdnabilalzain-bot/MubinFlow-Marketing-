// What must hold inside a product page, asked of a running browser. Any
// site built with the walk-in can run these against its own page.
import type { Page } from "playwright-core";

const state = () => {
  const page = document.querySelector("article.shown");
  const img = page?.querySelector<HTMLImageElement>(".wi-full img");
  const back = page?.querySelector<HTMLElement>(".wi-back");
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

export async function insideFaults(page: Page): Promise<string[]> {
  const now = await page.evaluate(state);
  const faults: string[] = [];
  if (now.soft) faults.push("the picture is soft");
  if (!now.back) faults.push("there is no way back");
  if (await trapped(page)) faults.push("the keyboard is trapped");
  return faults;
}
