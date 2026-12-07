import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createLogger, memorySink, REDACTED, watchPass, memoryBook,
  scriptedNotifier, scriptedPort, scriptedDay } from "../src";

const NOW = "2026-12-07T10:00:00.000Z";
const SECRET = "sk-live-AAAABBBBCCCCDDDD1234";
const CONTENT = "Buy two croissants and get a third free this Friday";

describe("the logs", () => {
  it("carry the client and the unit, in every line", () => {
    const { sink, lines } = memorySink();
    createLogger(sink, () => NOW)("info", "unit-done",
      { client: "demo-bakery", unit: "u-1" }, { ms: 41, ok: true });
    expect(JSON.parse(lines[0]!)).toMatchObject({ client: "demo-bakery",
      unit: "u-1", event: "unit-done", ms: 41 });
  });
  it("never carry a secret or a client's content", () => {
    const { sink, lines } = memorySink();
    const log = createLogger(sink, () => NOW);
    log("error", "call-failed", { client: "demo-bakery", unit: "u-2" },
      { detail: `Bearer ${SECRET}`, caption: CONTENT, body: CONTENT,
        token: SECRET, url: `https://x.test/?token=${SECRET}`,
        code: "vendor-refused" });
    log("info", "x", { client: SECRET, unit: null });
    const all = lines.join("\n");
    expect(all).not.toContain(SECRET);
    expect(all).not.toContain("croissants");
    expect(all).toContain(REDACTED);
    expect(all).toContain("vendor-refused");
  });
  it("a whole pass over the hard day writes neither", async () => {
    const { sink, lines } = memorySink();
    const log = createLogger(sink, () => NOW);
    const n = scriptedNotifier();
    const r = await watchPass({ port: scriptedPort(scriptedDay),
      book: memoryBook(), notifiers: [n], now: () => NOW });
    if (!r.ok) throw new Error("pass failed");
    for (const a of r.raised) {
      log("warn", "alert-raised", { client: a.client, unit: null },
        { rule: a.rule, severity: a.severity, text: CONTENT });
    }
    const all = lines.join("\n") + JSON.stringify(n.sent);
    expect(lines.length).toBeGreaterThan(0);
    expect(all).not.toContain(SECRET);
    expect(all).not.toContain("croissants");
  });
  it("the package's own source never prints or holds a key", () => {
    const dir = path.resolve(import.meta.dirname, "../src");
    for (const f of readdirSync(dir)) {
      const src = readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/console\.(log|info|warn|error)/);
      expect(src, f).not.toMatch(/sk-live|BEGIN [A-Z ]*PRIVATE KEY/);
    }
  });
});
