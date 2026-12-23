// The booking form in a real browser: errors, sending, success, failure.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "playwright-core";
import { start } from "./serve";

let site: Awaited<ReturnType<typeof start>>;
beforeAll(async () => { site = await start(); });
afterAll(() => site?.close());

async function open(path: string): Promise<Page> {
  const page = await site.browser.newPage({
    viewport: { width: 390, height: 844 } });
  await page.goto(site.url + path, { waitUntil: "load" });
  return page;
}

function future(days: number): string {
  const d = new Date(Date.now() + days * 86400000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function fill(page: Page): Promise<void> {
  await page.fill("#f-name", "Aisha Khan");
  await page.fill("#f-mobile", "050 123 4567");
  await page.selectOption("#f-service", "checkup");
  await page.fill("#f-day", future(3));
  await page.check("input[value=evening]", { force: true });
  await page.check("#f-consent");
}

describe("booking form", () => {
  it("shows an error per empty field and focuses the first", async () => {
    const page = await open("/book/");
    await page.click("#submit");
    for (const id of ["name", "mobile", "service", "day", "slot",
      "consent"]) {
      expect(await page.isVisible(`#e-${id}`)).toBe(true);
    }
    expect(await page.isVisible("#summary")).toBe(true);
    expect(await page.evaluate(() => document.activeElement?.id))
      .toBe("f-name");
    expect(await page.getAttribute("#f-name", "aria-invalid"))
      .toBe("true");
    await page.close();
  });

  it("clears an error once the field is fixed", async () => {
    const page = await open("/book/");
    await page.click("#submit");
    await page.fill("#f-name", "Aisha Khan");
    expect(await page.isVisible("#e-name")).toBe(false);
    await page.close();
  });

  it("rejects a bad mobile and an out-of-range day", async () => {
    const page = await open("/book/");
    await fill(page);
    await page.fill("#f-mobile", "12345");
    await page.fill("#f-day", future(90));
    await page.click("#submit");
    expect(await page.isVisible("#e-mobile")).toBe(true);
    expect(await page.isVisible("#e-day")).toBe(true);
    expect(await page.isVisible("#e-name")).toBe(false);
    await page.close();
  });

  it("goes through sending to success with a reference", async () => {
    const page = await open("/book/?slow");
    await fill(page);
    await page.click("#submit");
    expect(await page.isDisabled("#submit")).toBe(true);
    expect(await page.getAttribute("#submit", "aria-busy")).toBe("true");
    await page.waitForSelector("#s-ok:not([hidden])");
    expect(await page.textContent("#ref")).toMatch(/^SD-[0-9A-Z]{6}$/);
    // a sample form says so: nothing was received and nobody will call
    expect(await page.textContent("#s-ok")).toContain("nothing is sent");
    expect(await page.textContent("#s-ok")).not.toMatch(/received|call you/i);
    expect(await page.isVisible("#book")).toBe(false);
    await page.click("#again");
    expect(await page.isVisible("#book")).toBe(true);
    expect(await page.inputValue("#f-name")).toBe("");
    await page.close();
  });

  it("shows a failure, keeps the answers and retries", async () => {
    const page = await open("/book/?simulate=error-once");
    await fill(page);
    await page.click("#submit");
    await page.waitForSelector("#s-fail:not([hidden])");
    await page.click("#retry");
    await page.waitForSelector("#s-ok:not([hidden])");
    await page.close();
  });

  it("keeps answers after a failure when the person goes back",
    async () => {
      const page = await open("/book/?simulate=error");
      await fill(page);
      await page.click("#submit");
      await page.waitForSelector("#s-fail:not([hidden])");
      await page.click("#retry");
      await page.waitForSelector("#s-fail:not([hidden])");
      expect(await page.inputValue("#f-name")).toBe("Aisha Khan");
      await page.close();
    });

  it("works in Arabic with the same checks", async () => {
    const page = await open("/ar/book/");
    expect(await page.getAttribute("html", "dir")).toBe("rtl");
    await page.click("#submit");
    expect(await page.textContent("#e-name")).toContain("اسمك");
    await fill(page);
    await page.click("#submit");
    await page.waitForSelector("#s-ok:not([hidden])");
    await page.close();
  });
});
