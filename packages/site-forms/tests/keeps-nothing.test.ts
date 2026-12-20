// No data kept beyond the hand-over: the answer carries no word of the
// visitor, the handler has no store, and the source has none either.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { post, world } from "./kit";

const SRC = new URL("../src/", import.meta.url);

describe("nothing kept", () => {
  it("answers with ids and states, not the visitor's words", async () => {
    const w = await world();
    const a = await w.form.submit(post());
    const s = JSON.stringify(a);
    for (const v of ["Amal", "Haddad", "amal@customers", "Sharjah",
      "971501234567", "050 123"]) expect(s).not.toContain(v);
    expect(a).toMatchObject({ ok: true, receipt: { formId: "contact" } });
  });
  it("writes to no log and exposes no store", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const)
      .map((m) => vi.spyOn(console, m));
    const w = await world();
    await w.form.submit(post());
    await w.form.submit(post({ website: "x" }));
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    spies.forEach((s) => s.mockRestore());
    expect(Object.keys(w.form)).toEqual(["submit"]);
  });
  it("has no state, file, storage or log in its source", () => {
    const banned = [/new (Map|Set|WeakMap)\b/, /\bwriteFile/,
      /\bappendFile/, /localStorage|sessionStorage|indexedDB/,
      /\bconsole\./, /\bfs\b.*from|from "node:fs"/, /\blet \w+\s*=\s*\[/];
    for (const f of readdirSync(SRC)) {
      const t = readFileSync(new URL(f, SRC), "utf8")
        .replace(/FORM_SCRIPT[\s\S]*?\)\(document/, "");
      for (const b of banned) {
        expect(`${f}: ${b.test(t)}`).toBe(`${f}: false`);
      }
    }
  });
});
