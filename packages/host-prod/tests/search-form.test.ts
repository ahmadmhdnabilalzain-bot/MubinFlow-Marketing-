// The search order's form: what it takes, what it refuses, filed once.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import {
  checkSearchForm, cleanSite, fileSearchOrder, readSearchForm,
} from "../src/search-form";

const ok = { site: "demo-bakery.ae", sector: "food",
  areas: ["dubai"], goals: ["calls"], languages: ["en", "ar"] };

describe("search form", () => {
  it("makes the address whole and refuses private ones", () => {
    expect(cleanSite("demo-bakery.ae/menu extra")).toBe(
      "https://demo-bakery.ae/menu");
    for (const s of ["", "localhost", "http://127.0.0.1/", "10.0.0.1",
      "http://[::1]/", "shop.local", "https://u:p@demo.ae/", "nodot"]) {
      expect(cleanSite(s), s).toBeNull();
    }
    expect(cleanSite("127.0.0.1", (h) => h === "127.0.0.1")).toBe(
      "https://127.0.0.1/");
  });
  it("takes presets only, with limits", () => {
    expect(checkSearchForm(ok).ok).toBe(true);
    const code = (o: object) => {
      const r = checkSearchForm({ ...ok, ...o });
      return r.ok ? "ok" : r.code;
    };
    expect(code({ sector: "mining" })).toBe("bad-sector");
    expect(code({ areas: [] })).toBe("no-area");
    expect(code({ areas: ["london"] })).toBe("bad-area");
    // a repeated area is kept once
    expect(code({ areas: ["dubai", "dubai"] })).toBe("ok");
    expect(code({ areas: ["dubai", "sharjah", "ajman", "al-ain",
      "fujairah", "jumeirah"] })).toBe("bad-area");
    expect(code({ goals: [] })).toBe("no-goal");
    expect(code({ goals: ["fame"] })).toBe("bad-goal");
    expect(code({ goals: ["calls", "orders", "bookings",
      "enquiries"] })).toBe("bad-goal");
  });
  it("files once, starts the order, and keeps the brief", async () => {
    const r = memoryRecords();
    const a = await fileSearchOrder(r, "c1", "S-1", ok);
    const b = await fileSearchOrder(r, "c1", "S-1",
      { ...ok, sector: "retail" });
    expect(a.ok).toBe(true);
    expect(b).toMatchObject({ ok: false, code: "already-filed" });
    expect((await readSearchForm(r, "c1", "S-1"))?.sector).toBe("food");
    const o = await r.get<{ done: string[]; monthly: boolean;
      brief: object }>("search-order", "c1/S-1");
    expect(o?.done).toEqual(["brief", "readback"]);
    expect(o?.monthly).toBe(true);
    expect(o?.brief).toEqual({ sector: "food", areas: ["dubai"],
      goals: ["calls"] });
  });
});

describe("search form: the language answer (5bf)", () => {
  it("needs an answer, and never defaults one", () => {
    expect(checkSearchForm({ ...ok, languages: [] }))
      .toMatchObject({ ok: false, code: "no-language" });
  });
  it("refuses Arabic only before payment while findings lack Arabic", () => {
    expect(checkSearchForm({ ...ok, languages: ["ar"] }))
      .toMatchObject({ ok: false, code: "arabic-not-ready" });
    expect(checkSearchForm({ ...ok, languages: ["en", "ar"] }).ok).toBe(true);
  });
});
