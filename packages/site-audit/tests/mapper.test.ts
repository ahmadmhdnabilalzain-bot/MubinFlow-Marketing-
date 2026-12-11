import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { mapMove, planMove, toRules, toTsv, type Profile }
  from "../src/index";

const old = "https://old.example/";
const nw = "https://new.example/";
const P = (base: string, path: string, title: string, text = ""):
  Profile => ({ url: base + path, title, h1: title, text });

const OLD = [
  P(old, "", "Acme Dental Dubai", "family dentistry clinic in Dubai"),
  P(old, "services/teeth-whitening.html", "Teeth whitening",
    "whitening treatment brighten your smile in one visit"),
  P(old, "about-us", "About our clinic", "our doctors and our story"),
  P(old, "blog/2019/gum-care", "How to care for your gums",
    "daily brushing flossing gum disease prevention advice"),
  P(old, "ar/services/teeth-whitening.html", "تبييض الأسنان",
    "علاج تبييض الأسنان في زيارة واحدة"),
  P(old, "careers-2015", "Join the team 2015",
    "vacancies for hygienists nurses reception"),
];
const NEW = [
  P(nw, "", "Acme Dental Dubai", "family dentistry clinic in Dubai"),
  P(nw, "treatments/whitening", "Teeth whitening",
    "whitening treatment brighten your smile in one visit"),
  P(nw, "about", "About our clinic", "our doctors and our story"),
  P(nw, "journal/gum-care", "How to care for your gums",
    "daily brushing flossing gum disease prevention advice"),
  P(nw, "ar/treatments/whitening", "تبييض الأسنان",
    "علاج تبييض الأسنان في زيارة واحدة"),
  P(nw, "contact", "Contact the clinic", "call or visit book an appointment"),
];

const by = (ms: ReturnType<typeof mapMove>, from: string) =>
  ms.find((m) => m.from === from)!;

describe("mapMove", () => {
  const ms = mapMove(OLD, NEW);
  it("maps the home page and moved pages with high confidence", () => {
    expect(by(ms, old).to).toBe(nw);
    expect(by(ms, old).band).toBe("exact");
    const w = by(ms, `${old}services/teeth-whitening.html`);
    expect(w.to).toBe(`${nw}treatments/whitening`);
    expect(["high", "medium"]).toContain(w.band);
    expect(by(ms, `${old}about-us`).to).toBe(`${nw}about`);
    expect(by(ms, `${old}blog/2019/gum-care`).to)
      .toBe(`${nw}journal/gum-care`);
  });
  it("keeps Arabic pages with Arabic pages", () => {
    const m = by(ms, `${old}ar/services/teeth-whitening.html`);
    expect(m.to).toBe(`${nw}ar/treatments/whitening`);
    expect(m.confidence).toBeGreaterThan(by(ms,
      `${old}services/teeth-whitening.html`).confidence - 0.2);
  });
  it("leaves a page with no successor unmapped", () => {
    const m = by(ms, `${old}careers-2015`);
    expect(m.to).toBeNull();
    expect(m.band).toBe("none");
    expect(m.why).toMatch(/by hand/);
  });
  it("gives a number between 0 and 1 and sorts by it", () => {
    for (const m of ms) {
      expect(m.confidence).toBeGreaterThanOrEqual(0);
      expect(m.confidence).toBeLessThanOrEqual(1);
    }
    const c = ms.map((m) => m.confidence);
    expect(c).toEqual([...c].sort((x, y) => y - x));
  });
  it("works from paths alone when there is no page text", () => {
    const m = mapMove([{ url: `${old}about-us` }],
      [{ url: `${nw}about-us` }, { url: `${nw}contact` }]);
    expect(m[0]!.to).toBe(`${nw}about-us`);
    expect(m[0]!.confidence).toBeLessThanOrEqual(1);
  });
});

describe("toRules", () => {
  it("emits rules for matches and a review list for the rest", () => {
    const r = toRules(mapMove(OLD, NEW));
    expect(r.rules.every((x) => x.to.startsWith(nw))).toBe(true);
    expect(r.rules.some((x) => x.from === `${old}careers-2015`))
      .toBe(false);
    expect(r.issues).toEqual([]);
    expect(r.review.map((m) => m.from)).toContain(`${old}careers-2015`);
  });
});

async function serve(pages: Record<string, string>): Promise<
  { url: string; close: () => void }> {
  const srv: Server = createServer((req, res) => {
    const p = new URL(req.url ?? "/", "http://x").pathname;
    const html = pages[p];
    if (p === "/robots.txt" || html === undefined) {
      res.writeHead(404); return void res.end();
    }
    res.writeHead(200, { "content-type": "text/html" });
    res.end(html);
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${(srv.address() as AddressInfo).port}/`,
    close: () => { srv.close(); } };
}

const html = (t: string, links: string, body: string) =>
  `<html lang="en"><head><title>${t}</title></head><body><h1>${t}</h1>`
  + `${links}<p>${body}</p></body></html>`;

describe("planMove on two fixture sites", () => {
  it("reads both and maps old to new", async () => {
    const text = "We make hand cut stone tiles for floors and walls "
      + "in kitchens and bathrooms across the Emirates";
    const o = await serve({
      "/": html("Stone tiles", "<a href=\"/products\">p</a>", text),
      "/products": html("Stone floor tiles", "<a href=\"/\">h</a>",
        `${text} floors` ) });
    const n = await serve({
      "/": html("Stone tiles", "<a href=\"/shop/floor\">p</a>", text),
      "/shop/floor": html("Stone floor tiles", "<a href=\"/\">h</a>",
        `${text} floors`) });
    const m = await planMove({ oldUrl: o.url, newUrl: n.url, gapMs: 0,
      allowLocal: true });
    o.close(); n.close();
    expect(m.oldPages).toBe(2);
    expect(m.newPages).toBe(2);
    const row = m.mappings.find((x) => x.from.endsWith("/products"))!;
    expect(row.to).toBe(`${n.url}shop/floor`);
    expect(toTsv(m)).toContain("/products\t");
    expect(m.issues).toEqual([]);
  });
});
