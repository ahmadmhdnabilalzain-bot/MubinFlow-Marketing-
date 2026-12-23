// Live run: a page made from a template, in real Chromium, against a
// local server that runs the real site-forms handler and whose inbox
// refuses the first note and takes the second. English and Arabic, phone
// and desktop, the HTML page and the React export.
import fs from "node:fs";
import path from "node:path";
import { enquiryServer, htmlPage, reactPage } from "../tests/forms-kit";
import { marketingTemplateRender } from "../src/index";
import { launch } from "./browser";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const lines: string[] = [
  `round2-forms live run, ${new Date().toISOString().slice(0, 10)}`,
  "template freight-quote; receiver: site-forms createFormHandler;",
  "inbox stand-in: refuses the first note, takes the rest", ""];
const b = await launch();
const s = await enquiryServer();
let bad = 0;
const say = (ok: boolean, line: string) => {
  if (!ok) bad++;
  lines.push(`${ok ? "PASS" : "FAIL"} ${line}`);
};

try {
  for (const kind of ["html", "react"] as const) {
    for (const lang of ["en", "ar"] as const) {
      for (const width of [390, 1280]) {
        s.reset(); s.posts.length = 0; s.notes.length = 0;
        s.answers.length = 0;
        const url = `/${kind}-${lang}-${width}`;
        s.pages.set(url, kind === "html" ? htmlPage(lang)
          : await reactPage(lang));
        const p = await b.newPage({ viewport: { width, height: 800 } });
        await p.goto(s.base + url);
        await p.fill('[name="name"]', "Test Visitor");
        await p.fill('[name="email"]', "visitor@test-client.example");
        const words = lang === "en" ? "Can you move two pallets?"
          : "هل تنقلون منصتين؟";
        await p.fill('[name="message"]', words);
        await p.check('[name="consent"]');
        await p.waitForTimeout(3200);
        const results: string[] = [];
        for (const want of ["failed", "sent"]) {
          await p.click('form [type="submit"]');
          await p.locator(`form[data-state="${want}"]`).waitFor();
          const note = await p.locator(".mf-notice").textContent();
          const kept = await p.locator('[name="message"]').inputValue();
          results.push(`${want}: shown "${note}", box holds "${kept}"`);
          say(want === "failed" ? kept === words : kept === "",
            `${kind} ${lang} ${width}px ${results.at(-1)}`);
        }
        const codes = s.answers.map((a) => a.ok ? "ok" : a.code);
        say(codes.join() === "held,ok" && s.notes.length === 1,
          `${kind} ${lang} ${width}px server answered ${codes.join(", ")};`
          + ` notes delivered ${s.notes.length}`);
        const wide = await p.evaluate(() =>
          document.documentElement.scrollWidth <= innerWidth);
        const box = await p.locator('form [type="submit"]').boundingBox();
        say(wide && box!.height >= 44, `${kind} ${lang} ${width}px no `
          + `sideways scroll ${wide}, button ${Math.round(box!.height)}px`);
        await p.close();
      }
    }
  }
  for (const lang of ["en", "ar"] as const) {
    s.pages.set(`/preview-${lang}`, marketingTemplateRender("freight-quote",
      { preview: true, settings: { lang } }).html);
    const p = await b.newPage({ viewport: { width: 390, height: 800 } });
    await p.goto(`${s.base}/preview-${lang}`);
    let posts = 0;
    p.on("request", () => { posts++; });
    await p.fill('[name="name"]', "Test Visitor");
    await p.fill('[name="email"]', "visitor@test-client.example");
    await p.check('[name="consent"]');
    await p.click('form [type="submit"]');
    const note = await p.locator(".mf-notice").textContent();
    say(posts === 0, `preview ${lang} shown "${note}", requests ${posts}`);
    await p.close();
  }
  let refused = "";
  try { marketingTemplateRender("freight-quote"); } catch (e) {
    refused = (e as Error).message;
  }
  say(refused !== "", `build without an address refused: ${refused}`);
} finally {
  await s.close();
  await b.close();
}
lines.push("", `failed checks: ${bad}`);
fs.writeFileSync(path.join(ROOT, "docs/verification/round2-forms.txt"),
  `${lines.join("\n")}\n`);
console.log(lines.join("\n"));
