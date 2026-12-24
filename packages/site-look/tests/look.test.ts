import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { createSiteLook } from "../src/look";
import { files, serve, type Site } from "./kit";

const have = findChromium() !== null;
const d = have ? describe : describe.skip;

let site: Site;
beforeAll(async () => { site = await serve(); });
afterAll(async () => { await site.close(); });

const mk = (extra: object = {}) => {
  const f = files();
  return { f, port: createSiteLook({ files: f, allowLocal: true,
    seconds: 20, ...extra }) };
};
const ask = (p: ReturnType<typeof mk>["port"], path: string,
  view: "desktop" | "mobile" = "desktop") => p.look("c1", {
  address: `${site.url}${path}`, view, allowed: [site.host] });
const val = (f: any) => { expect(f.measured).toBe(true); return f.value; };

d("a look at a small site", () => {
  it("measures an English page as a person would see it", async () => {
    const { f, port } = mk();
    const r: any = await ask(port, "/");
    expect(r.ok).toBe(true);
    const x = r.looked.facts;
    expect(val(x.page)).toMatchObject({ title: "Sand Cafe",
      description: "Coffee by the sea", language: "en", direction: "ltr",
      status: 200 });
    expect(val(x.headings).map((h: any) => h.text)).toEqual([
      "Welcome to Sand Cafe", "Fresh every morning"]);
    expect(val(x.words)).toBeGreaterThan(8);
    expect(val(x.buttons)).toEqual(["Book a table"]);
    const form = val(x.forms)[0];
    expect(form.method).toBe("post");
    expect(form.fields.map((q: any) => q.name)).toEqual(["who", "mail"]);
    expect(form.fields[0]).toMatchObject({ label: "Name", required: true });
    expect(val(x.structuredData)).toEqual({ blocks: 1,
      types: ["CafeOrCoffeeShop"] });
    expect(val(x.marks)).toMatchObject({ robots: "index,follow",
      hreflang: ["ar"] });
    expect(val(x.links)).toMatchObject({ total: 2, own: 1 });
    expect(val(x.pictures)).toMatchObject({ total: 2, withoutAlt: 1 });
    expect(val(x.sitemap)).toEqual({ exists: true, status: 200 });
    expect(val(x.robotsFile)).toEqual({ exists: true, status: 200 });
    expect(val(x.consoleErrors).join(" ")).toMatch(/boom on the page/);
    expect(val(x.weight).requests).toBeGreaterThanOrEqual(3);
    expect(val(x.timing).loadMs).toBeGreaterThan(0);
    expect(val(x.fonts)).toContain("Georgia");
    expect(val(x.colours).length).toBeGreaterThan(0);
    const pics = r.looked.pictures;
    expect(pics[0].part).toBe("top");
    expect(pics.length).toBe(4);
    for (const p of pics) expect((await f.read("c1", p.ref)).ok).toBe(true);
  });

  it("waits for a slow picture and weighs it", async () => {
    const { port } = mk();
    const r: any = await ask(port, "/");
    const slow = val(r.looked.facts.pictures).listed
      .find((i: any) => i.address.endsWith("/slow.png"));
    expect(slow.naturalWidth).toBe(1);
    expect(slow.weightBytes).toBeGreaterThan(0);
  });

  it("reads an Arabic page as right to left", async () => {
    const { port } = mk();
    const r: any = await ask(port, "/ar");
    const x = r.looked.facts;
    expect(val(x.page)).toMatchObject({ language: "ar", direction: "rtl",
      title: "مقهى الرمال" });
    expect(val(x.words)).toBeGreaterThan(5);
    expect(r.looked.pictures.length).toBe(1);
  });

  it("shows a phone's view, narrower than the desktop's", async () => {
    const { port } = mk();
    const a: any = await ask(port, "/", "desktop");
    const b: any = await ask(port, "/", "mobile");
    expect(b.ok).toBe(true);
    expect(b.looked.view).toBe("mobile");
    expect(b.looked.pageHeightPx).not.toBe(a.looked.pageHeightPx);
  });

  it("says plainly what it could not measure", async () => {
    const { port } = mk();
    const r: any = await ask(port, "/missing");
    expect(r.looked.facts.page.value.status).toBe(404);
    expect(r.looked.facts.sitemap.value.exists).toBe(true);
    expect(r.looked.facts.headings.value[0].text).toBe("Not found");
  });
});

d("what a look never does", () => {
  it("sends a plain agent name and keeps no cookie", async () => {
    site.seen.ua.length = 0; site.seen.cookies.length = 0;
    const { port } = mk();
    await ask(port, "/"); await ask(port, "/");
    expect([...new Set(site.seen.ua)]).toEqual(["MubinFlow-SiteLook/1.0"]);
    expect(site.seen.cookies).toEqual(["", ""]);
  });

  it("sends no form: a page that submits one is not obeyed", async () => {
    site.seen.posts = 0;
    const { port } = mk();
    const r: any = await ask(port, "/post");
    expect(r.ok).toBe(true);
    expect(site.seen.posts).toBe(0);
  });

  it("refuses a page that sends the look to another site", async () => {
    const { port } = mk();
    const r: any = await ask(port, "/out");
    expect(r.message).toMatch(/own site/);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("site-refused");
    expect(r.message).toMatch(/own site/);
  });

  it("ends a look that takes too long", async () => {
    const { port } = mk({ seconds: 2 });
    const r: any = await ask(port, "/hang");
    expect(r.ok).toBe(false);
    expect(r.code).toBe("failed");
  });
});

d("the functions run in the page", () => {
  it("run when a transpiler names them (the helper is set)", async () => {
    const { port } = mk();
    const r: any = await ask(port, "/");
    // `links` and `colours` hold named helpers inside; under `tsx`
    // they fail without `__name`, which the live proof found.
    expect(r.looked.facts.links.measured).toBe(true);
    expect(r.looked.facts.colours.measured).toBe(true);
  });
});

d("a page behind a sign-in", () => {
  it.each([["/private", /answered 401/], ["/to-login", /sign-in page/],
    ["/login", /sign-in form and little else/],
    ["/profile", /over its content/]])("refuses %s", async (path, why) => {
    const { port } = mk();
    const r: any = await ask(port, path);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("site-refused");
    expect(r.message).toMatch(/behind a sign-in/);
    expect(r.message).toMatch(why);
    expect(r.message).toMatch(/not seen: behind a sign-in/);
  });
  it("does not refuse a page that has a form but no password", async () => {
    const { port } = mk();
    expect((await ask(port, "/") as any).ok).toBe(true);
  });
});

d("a look at chosen widths", () => {
  it("adds the top of the page at each width, and where it overflows",
    async () => {
      const { port } = mk();
      const r: any = await port.look("c1", { address: `${site.url}/`,
        view: "desktop", allowed: [site.host], widths: [320, 1440] });
      expect(r.ok).toBe(true);
      const w = r.looked.widthPictures;
      expect(w.map((x: any) => x.width)).toEqual([320, 1440]);
      expect(w.every((x: any) => typeof x.overflowX === "boolean"))
        .toBe(true);
      expect(r.looked.pictures.length).toBeGreaterThan(0);
    }, 60000);

  it("gives no width pictures when none were asked", async () => {
    const { port } = mk();
    const r: any = await ask(port, "/");
    expect(r.looked.widthPictures).toBeUndefined();
  }, 60000);
});
