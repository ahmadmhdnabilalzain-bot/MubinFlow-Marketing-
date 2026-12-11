// Every Arabic letter on every Arabic page is drawn by a face the page
// loads, never by a system fallback (round 51, PF1).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildSite, start } from "./serve";

const PAGES = ["/ar/", "/ar/services/", "/ar/doctors/", "/ar/book/"];
let site: Awaited<ReturnType<typeof start>>;

beforeAll(async () => { buildSite(); site = await start(); });
afterAll(() => site.close());

interface Used { text: string; fonts: { name: string; custom: boolean }[] }

/** Elements whose own text holds an Arabic letter, with the platform
 * fonts Chromium used to draw each (CDP, so SVG text is included). */
async function used(path: string): Promise<Used[]> {
  const page = await site.browser.newPage();
  await page.goto(site.url + path, { waitUntil: "load" });
  await page.evaluate("document.fonts.ready.then(() => 0)");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
  const { nodeIds } = await cdp.send("DOM.querySelectorAll",
    { nodeId: root.nodeId, selector: "body *" });
  const out: Used[] = [];
  for (const nodeId of nodeIds) {
    const own = await cdp.send("DOM.resolveNode", { nodeId });
    const { result } = await cdp.send("Runtime.callFunctionOn", {
      objectId: own.object.objectId!, returnByValue: true,
      functionDeclaration: `function(){return [...this.childNodes]
        .filter(n=>n.nodeType===3).map(n=>n.data).join("")}` });
    const text = String(result.value ?? "");
    if (!/[ء-ي]/.test(text)) continue;
    const r = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    out.push({ text: text.trim(), fonts: r.fonts.map((f) =>
      ({ name: f.familyName, custom: f.isCustomFont })) });
  }
  await page.close();
  return out;
}

describe.each(PAGES)("Arabic page %s", (path) => {
  it("draws every Arabic letter with a loaded face", async () => {
    const seen = await used(path);
    expect(seen.length).toBeGreaterThan(5);
    for (const u of seen) {
      for (const f of u.fonts) {
        expect(f.custom, `"${u.text}" drawn in ${f.name}`).toBe(true);
      }
    }
  });
});
