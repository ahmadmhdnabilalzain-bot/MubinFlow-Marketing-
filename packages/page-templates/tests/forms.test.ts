// A template page's forms: an enquiry reaches the receiver or stays on
// the screen. Nothing is silent.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { chromiumFound, launch } from "../live/browser";
import { marketingTemplateExport, marketingTemplateRender }
  from "../src/index";
import { enquiryServer, formData, htmlPage, reactPage, TEMPLATE }
  from "./forms-kit";

describe("build time", () => {
  it("refuses a page whose contact form has nowhere to send", () => {
    expect(() => marketingTemplateRender(TEMPLATE))
      .toThrow(/nowhere to send/);
    expect(() => marketingTemplateExport(TEMPLATE, {}, "react"))
      .toThrow(/nowhere to send/);
  });
  it("refuses an address that is not one", () => {
    for (const action of ["", "#", "javascript:void(0)", "enquiry"]) {
      const site = formData();
      site.form = { ...site.form!, action };
      expect(() => marketingTemplateRender(TEMPLATE, { site }), action)
        .toThrow();
    }
    expect(() => marketingTemplateRender("clinic-calm", {
      blocks: ["site-booking"], site: { booking: { action: "#",
        service: { en: "a", ar: "ب" }, slots: [] } } }))
      .toThrow(/real address/);
  });
  it("leaves no dead link and no handler that swallows a press", () => {
    for (const id of ["dashboard-ops", "app-booking", "design-sheet",
      "app-chat", "clinic-calm"]) {
      const { body } = marketingTemplateRender(id, { preview: true });
      expect(body, id).not.toContain('href="#"');
      expect(body, id).not.toContain("return false");
    }
  });
});

let b: Browser;
let s: Awaited<ReturnType<typeof enquiryServer>>;
beforeAll(async () => {
  if (!chromiumFound()) return;
  b = await launch(); s = await enquiryServer();
}, 60_000);
afterAll(async () => { await b?.close(); await s?.close(); });

const FORM = "form[data-form], form[data-mt-preview]";
const state = (p: Page, v: string) =>
  p.locator(`form[data-state="${v}"]`).waitFor({ timeout: 8000 });
const note = (p: Page) => p.locator(".mf-notice").textContent();
const typed = (p: Page) => p.locator(FORM).evaluate((f) =>
  Object.fromEntries(new FormData(f as HTMLFormElement)));

async function fill(p: Page) {
  await p.fill('[name="name"]', "Amal Haddad");
  await p.fill('[name="email"]', "amal@customers.example");
  await p.fill('[name="message"]', "هل توصلون إلى الشارقة؟");
  await p.check('[name="consent"]');
}

async function open(path: string, html: string): Promise<Page> {
  s.pages.set(path, html);
  const p = await b.newPage();
  await p.goto(s.base + path);
  return p;
}

describe.skipIf(!chromiumFound())("an enquiry in a browser", () => {
  for (const [kind, lang] of [["html", "en"], ["html", "ar"],
    ["react", "en"], ["react", "ar"]] as const) {
    it(`${kind} ${lang}: kept when refused, sent when taken`, async () => {
      s.reset(); s.posts.length = 0; s.notes.length = 0;
      const p = await open(`/${kind}-${lang}`, kind === "html"
        ? htmlPage(lang) : await reactPage(lang));
      await fill(p);
      await p.waitForTimeout(3200); // the receiver's own spam guard
      await p.click('form [type="submit"]');
      await state(p, "failed");
      expect(await note(p)).toContain(lang === "en"
        ? "Not sent" : "لم يتم الإرسال");
      expect((await typed(p))["message"]).toBe("هل توصلون إلى الشارقة؟");
      await p.click('form [type="submit"]');
      await state(p, "sent");
      expect(await note(p)).toContain(lang === "en"
        ? "Sent." : "تم الإرسال");
      expect((await typed(p))["message"]).toBe("");
      expect(s.notes).toHaveLength(1);
      expect(s.notes[0]!.text).toContain("هل توصلون إلى الشارقة؟");
      expect(s.posts[0]!["submissionId"]).not
        .toBe(s.posts[1]!["submissionId"]);
      expect(p.url()).toBe(`${s.base}/${kind}-${lang}`);
      await p.close();
    }, 60_000);
  }

  it("never posts a card number", async () => {
    s.posts.length = 0;
    const p = await open("/card", htmlPage("en"));
    await fill(p);
    await p.fill('[name="message"]', "take 4111 1111 1111 1111");
    await p.click('form [type="submit"]');
    await state(p, "failed");
    expect(await note(p)).toContain("card number");
    expect(s.posts).toHaveLength(0);
    await p.close();
  }, 60_000);

  it("does not take its own hidden fields for a card", async () => {
    s.posts.length = 0;
    const p = await open("/ids", htmlPage("en"));
    await p.evaluate(() => {
      crypto.randomUUID = () => "4111-1111-1111-1111-abcd" as never;
    });
    await fill(p);
    // the first send leaves its id in the form; the second reads it
    await p.click('form [type="submit"]');
    await state(p, "failed");
    await p.click('form [type="submit"]');
    await expect.poll(() => s.posts.length).toBe(2);
    await p.close();
  }, 60_000);

  it("no answer: words kept, the retry has the same id", async () => {
    const p = await open("/drop", htmlPage("en"));
    const ids: (string | null)[] = [];
    await p.route("**/api/enquiry", async (r) => {
      ids.push(new URLSearchParams(r.request().postData() ?? "")
        .get("submissionId"));
      if (ids.length === 1) return r.abort();
      return r.fulfill({ contentType: "text/html", body: "<p>ok</p>" });
    });
    await fill(p);
    for (let i = 0; i < 2; i++) {
      await p.click('form [type="submit"]');
      await state(p, "failed");
    }
    expect((await typed(p))["name"]).toBe("Amal Haddad");
    expect(ids[1]).toBe(ids[0]);
    await p.close();
  }, 30_000);

  it("a second press while sending posts nothing more", async () => {
    const p = await open("/twice", htmlPage("en"));
    let calls = 0;
    await p.route("**/api/enquiry", () => { calls++; });
    await fill(p);
    await p.click('form [type="submit"]');
    await state(p, "sending");
    await p.locator(FORM).evaluate((f) =>
      (f as HTMLFormElement).requestSubmit());
    await p.waitForTimeout(200);
    expect(calls).toBe(1);
    await p.close();
  }, 30_000);

  it("a preview says so and sends nothing", async () => {
    for (const lang of ["en", "ar"] as const) {
      const p = await open(`/preview-${lang}`, marketingTemplateRender(
        TEMPLATE, { preview: true, settings: { lang } }).html);
      let calls = 0;
      p.on("request", () => { calls++; });
      await fill(p);
      await p.click('form [type="submit"]');
      await state(p, "preview");
      expect(await note(p)).toContain(lang === "en"
        ? "preview" : "معاينة");
      expect((await typed(p))["name"]).toBe("Amal Haddad");
      expect(calls).toBe(0);
      await p.close();
    }
  }, 30_000);
});
