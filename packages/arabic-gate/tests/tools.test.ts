import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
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
  it("is not clean when its Python cannot run the job", async () => {
    const keep = process.env["ARABIC_TOOLS_PYTHON"];
    process.env["ARABIC_TOOLS_PYTHON"] = "/nonexistent/python";
    try {
      expect(await marketingRunCamel(LINES)).toMatchObject({ ran: false });
    } finally {
      if (keep === undefined) delete process.env["ARABIC_TOOLS_PYTHON"];
      else process.env["ARABIC_TOOLS_PYTHON"] = keep;
    }
  });
});

/** A stand-in Python that takes a while and logs when it ran. */
async function slowPython(seconds: number, work: (log: () => string[]) =>
  Promise<void>) {
  const dir = mkdtempSync(path.join(tmpdir(), "slow-py-"));
  const log = path.join(dir, "log");
  writeFileSync(path.join(dir, "py"), `#!/bin/sh\ncat >/dev/null\n`
    + `echo in >> ${log}\nsleep ${seconds}\necho out >> ${log}\n`
    + "echo '[]'\n", { mode: 0o755 });
  const keep = process.env["ARABIC_TOOLS_PYTHON"];
  process.env["ARABIC_TOOLS_PYTHON"] = path.join(dir, "py");
  try {
    await work(() => readFileSync(log, "utf8").trim().split("\n"));
  } finally {
    if (keep === undefined) delete process.env["ARABIC_TOOLS_PYTHON"];
    else process.env["ARABIC_TOOLS_PYTHON"] = keep;
    rmSync(dir, { recursive: true });
  }
}

describe("the CAMeL runner beside a host's other work", () => {
  it("lets the process answer while it runs", async () => {
    const s = await server(() => ({}));
    await slowPython(2, async () => {
      const t0 = Date.now();
      const check = marketingRunCamel(LINES);
      await fetch(s.url);
      expect(Date.now() - t0).toBeLessThan(1000);
      expect(await check).toMatchObject({ ran: true, findings: [] });
    });
  });
  it("runs no more checks at once than the limit", async () => {
    await slowPython(0.3, async (log) => {
      const all = await Promise.all([1, 2, 3].map(() =>
        marketingRunCamel(LINES)));
      expect(all.every((r) => r.ran)).toBe(true);
      expect(log()).toEqual(["in", "out", "in", "out", "in", "out"]);
    });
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
