import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { marketingRunCamel } from "../src/tool-camel";
import {
  LANGUAGETOOL_OFF, marketingRunLanguageTool,
} from "../src/tool-languagetool";
import { LINES } from "./kit";

let close: (() => void) | undefined;
afterEach(() => close?.());

async function server(answer: (body: string) => object | number) {
  const bodies: string[] = [];
  const s = createServer((req, res) => {
    let b = "";
    req.on("data", (d) => (b += d));
    req.on("end", () => {
      bodies.push(b);
      const a = answer(b);
      res.statusCode = typeof a === "number" ? a : 200;
      res.end(JSON.stringify(typeof a === "number" ? {} : a));
    });
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  close = () => s.close();
  return { url: `http://127.0.0.1:${(s.address() as AddressInfo).port}/`,
    bodies };
}

describe("the LanguageTool reader", () => {
  it("names the line of each match and sends only to the given host",
    async () => {
      const s = await server(() => ({ matches: [{ message: "m", offset: 0,
        length: 3, rule: { id: "R1" }, replacements: [{ value: "إلى" }] }] }));
      const r = await marketingRunLanguageTool(LINES, s.url);
      expect(r.ran).toBe(true);
      if (!r.ran) return;
      expect(r.findings.map((f) => f.line)).toEqual(["a", "b"]);
      expect(r.findings[0]).toMatchObject({ source: "languagetool",
        message: "R1: m", fix: "إلى" });
      expect(s.bodies[0]).toContain("language=ar");
      for (const rule of LANGUAGETOOL_OFF) {
        expect(decodeURIComponent(s.bodies[0]!)).toContain(rule);
      }
    });
  it("is not clean when the server is down or answers an error", async () => {
    const s = await server(() => 500);
    const bad = await marketingRunLanguageTool(LINES, s.url);
    expect(bad).toMatchObject({ ran: false });
    const none = await marketingRunLanguageTool(LINES,
      "http://127.0.0.1:1/");
    expect(none).toMatchObject({ ran: false });
  });
});

describe("the CAMeL runner", () => {
  it("is not clean when its Python cannot run the job", () => {
    const keep = process.env["ARABIC_TOOLS_PYTHON"];
    process.env["ARABIC_TOOLS_PYTHON"] = "/nonexistent/python";
    try {
      expect(marketingRunCamel(LINES)).toMatchObject({ ran: false });
    } finally {
      if (keep === undefined) delete process.env["ARABIC_TOOLS_PYTHON"];
      else process.env["ARABIC_TOOLS_PYTHON"] = keep;
    }
  });
});

describe("the review seats follow org/runtime.json", () => {
  const m = { "arabic-editor": "claude-sonnet-5-5" };
  it("takes the editor's row and the arabic-second seat", async () => {
    const { marketingRuntimeSeats } = await import("../src/seats-live");
    expect(marketingRuntimeSeats({ models: m, seats: {
      "arabic-second": "claude-opus-5-5" } })).toEqual({
      editor: "claude-sonnet-5-5", second: "claude-opus-5-5" });
  });
  it("refuses a file with no second seat, or the same model twice",
    async () => {
      const { marketingRuntimeSeats } = await import("../src/seats-live");
      expect(() => marketingRuntimeSeats({ models: m })).toThrow(
        /no arabic-second/);
      expect(() => marketingRuntimeSeats({ models: m, seats: {
        "arabic-second": "claude-sonnet-5-5" } })).toThrow(/different model/);
    });
});
