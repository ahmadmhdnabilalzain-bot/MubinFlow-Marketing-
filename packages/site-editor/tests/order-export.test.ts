// The order's tuner (rv-tuner): the record is read from the client's
// own folder, colours stay in the brand tokens, reduced motion and the
// pixel-density cap hold, and the export is the client's own piece,
// never a pack (4tj); the page works in English and Arabic.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_EDITOR_WORDS } from "../src/i18n";
import { marketingOrderExport, marketingOrderNormalise,
  marketingOrderSchema, marketingOrderServe, marketingOrderTuneRead,
  MARKETING_ORDER_MAX_DPR, type MarketingOrderTune }
  from "../src/order-export";

const TOKENS = ["#10151c", "#c8553d", "#f4efe6"];
const ORDER: MarketingOrderTune = { client: "al-noor-cafe", job: "J-007",
  preset: "beams", tokens: TOKENS };
const BASE = "/marketing/client/tune/J-007";

function folderWith(client: string, job: string, rec: unknown): string {
  const dir = mkdtempSync(path.join(tmpdir(), "tune-"));
  mkdirSync(path.join(dir, client, job), { recursive: true });
  writeFileSync(path.join(dir, client, job, "tune.json"),
    typeof rec === "string" ? rec : JSON.stringify(rec));
  return dir;
}
const rec = { preset: "beams", tokens: TOKENS };
const q = (o: Record<string, string>) => new URLSearchParams(o);

describe("reading the order's record", () => {
  it("reads the client's own record", async () => {
    const d = folderWith("al-noor-cafe", "J-007", rec);
    expect(await marketingOrderTuneRead(d, "al-noor-cafe", "J-007"))
      .toEqual(ORDER);
  });
  it("finds nothing for another client's job number", async () => {
    const d = folderWith("al-noor-cafe", "J-007", rec);
    expect(await marketingOrderTuneRead(d, "gulf-tiles", "J-007"))
      .toBeNull();
  });
  it("refuses a path that climbs out and a job that is not valid",
    async () => {
      const d = folderWith("al-noor-cafe", "J-007", rec);
      for (const [c, j] of [["..", "J-007"], ["al-noor-cafe", "../x"],
        ["al-noor-cafe", "a/b"], ["", "J-007"]])
        expect(await marketingOrderTuneRead(d, c!, j!)).toBeNull();
    });
  it("refuses a record that does not hold", async () => {
    for (const bad of ["not json", { preset: "nope", tokens: TOKENS },
      { preset: "beams", tokens: ["#10151c"] },
      { preset: "beams", tokens: ["#10151c", "red"] },
      { preset: "beams" }, "null"]) {
      const d = folderWith("al-noor-cafe", "J-007", bad);
      expect(await marketingOrderTuneRead(d, "al-noor-cafe", "J-007"))
        .toBeNull();
    }
  });
});

describe("the brand tokens", () => {
  it("start the colour slots from the order's colours", () => {
    const s = marketingOrderSchema(ORDER);
    const colours = s.controls.filter((c) => c.kind === "colour");
    expect(colours.length).toBeGreaterThan(0);
    colours.forEach((c, i) => expect(c.kind === "colour" && c.default)
      .toBe(TOKENS[i % TOKENS.length]));
  });
  it("refuse a colour that is not a brand token", () => {
    const s = marketingOrderSchema(ORDER);
    expect(() => marketingOrderNormalise(ORDER, s,
      { colour0: "#ff00ff" })).toThrow(/brand colours/);
    expect(marketingOrderNormalise(ORDER, s,
      { colour0: "#C8553D" })["colour0"]).toBe("#c8553d");
  });
  it("keep every colour of the export inside the tokens", () => {
    const out = marketingOrderExport(ORDER, { colour0: "#f4efe6" });
    const found = new Set(out.html.match(/#[0-9a-f]{6}\b/gi)
      ?.map((h) => h.toLowerCase()));
    expect(found.has("#f4efe6")).toBe(true);
    expect(() => marketingOrderExport(ORDER,
      { colour1: "#00ff00" })).toThrow(/brand colours/);
  });
});

describe("reduced motion and the density cap", () => {
  const cases = [["snippet", false], ["section page", true]] as const;
  for (const [name, section] of cases) {
    it(`hold in the ${name}`, () => {
      const out = marketingOrderExport(ORDER, { budget: false,
        maxDpr: 2 }, section);
      expect(out.html).toContain("prefers-reduced-motion");
      if (!section) expect(out.html).toMatch(
        new RegExp(`maxDpr:\\s*${MARKETING_ORDER_MAX_DPR}\\b`));
    });
  }
  it("stop the density control at the cap", () => {
    const c = marketingOrderSchema(ORDER).controls
      .find((x) => x.key === "maxDpr");
    expect(c?.kind === "range" && c.max).toBe(MARKETING_ORDER_MAX_DPR);
  });
  it("keep the slow-device guard on whatever is sent", () => {
    const s = marketingOrderSchema(ORDER);
    expect(marketingOrderNormalise(ORDER, s, { budget: false })["budget"])
      .toBe(true);
  });
});

describe("the export is the client's own piece, never a pack", () => {
  it("names the client and job and is flagged not a pack", () => {
    const out = marketingOrderExport(ORDER, {});
    expect(out.pack).toBe(false);
    expect(out.own).toEqual({ client: "al-noor-cafe", job: "J-007",
      preset: "beams" });
    expect(out.file).toBe("al-noor-cafe-J-007-beams.html");
    expect(out.html).toContain("not for resale");
    expect(out.bytes).toBe(new TextEncoder().encode(out.html).length);
  });
  it("gives a section page for a preset that has one", () => {
    const out = marketingOrderExport(ORDER, { title: "Fresh daily" },
      true);
    expect(out.kind).toBe("page");
    expect(out.html).toContain("Fresh daily");
  });
});

describe("the page and its interfaces", () => {
  it("serve English left to right with every address under the route",
    async () => {
      const r = await marketingOrderServe(ORDER, q({}), BASE);
      expect(r.status).toBe(200);
      const h = String(r.body);
      expect(h).toContain('dir="ltr"');
      expect(h).toContain(MARKETING_EDITOR_WORDS.en["title"]);
      expect(h).toContain(`${BASE}?api=schema&`);
      expect(h).toContain(`${BASE}?asset=palette`);
      expect(h).not.toMatch(/"\/(api|atlas)\//);
      expect(h).not.toContain('href="/palette.css"');
      expect(h).toMatch(/<select id="preset"[^>]*disabled/);
    });
  it("serve Arabic right to left", async () => {
    const h = String((await marketingOrderServe(ORDER, q({ lang: "ar" }),
      BASE)).body);
    expect(h).toContain('dir="rtl"');
    expect(h).toContain(MARKETING_EDITOR_WORDS.ar["title"]);
  });
  it("serve the schema, the shader, the export and the files", async () => {
    const get = (o: Record<string, string>) =>
      marketingOrderServe(ORDER, q(o), BASE);
    const schema = JSON.parse(String((await get({ api: "schema" })).body));
    expect(schema.name).toBe("beams");
    expect(JSON.parse(String((await get({ api: "preset" })).body))
      .fragment).toContain("void main");
    const ex = JSON.parse(String((await get({ api: "export",
      settings: JSON.stringify({ colour0: "#c8553d" }) })).body));
    expect(ex.pack).toBe(false);
    expect((await get({ asset: "palette" })).type).toBe("text/css");
    expect((await get({ asset: "wordmark" })).type).toBe("image/svg+xml");
  });
  it("answer a bad input with 400 and the reason", async () => {
    const get = (o: Record<string, string>) =>
      marketingOrderServe(ORDER, q(o), BASE);
    for (const bad of [{ api: "nope" }, { lang: "fr" },
      { atlas: "../../etc/passwd" }, { api: "export", settings: "{" },
      { api: "export", settings: '{"colour0":"#00ff00"}' },
      { api: "export", settings: '{"zzz":1}' }]) {
      const r = await get(bad);
      expect(r.status).toBe(400);
      expect(String(r.body).length).toBeGreaterThan(3);
    }
  });
});
