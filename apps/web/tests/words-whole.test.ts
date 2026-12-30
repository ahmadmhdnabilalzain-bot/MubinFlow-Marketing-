// A person's words have no ceiling but the one high guard of 100,000
// characters (LEDGER 5dp): each door takes a long text and keeps every
// word of it.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT_WORDS_MAX, tooLong }
  from "@payroll/marketing-client-api/limits";
import { helpRaise } from "../src/server/data/help";
import { fileSupport } from "../src/server/data/support";
import { jobAct } from "../src/server/data/mine-job";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

// every word differs, so a cut anywhere would show
const LONG = Array.from({ length: 7000 }, (_, i) => `word${i}`).join(" ");
const kept = async (name: string) => {
  const l = await w.kit.ports.store.list(CLIENT, name as never);
  return JSON.stringify(l.ok ? l.records : []);
};

describe("a client's long words", () => {
  it("are under the one guard of 100,000 characters", () => {
    expect(CLIENT_WORDS_MAX).toBe(100_000);
    expect(tooLong(LONG)).toBe(false);
    expect(tooLong("a".repeat(100_001))).toBe(true);
  });
  it("are kept whole by the support form", async () => {
    const r = await fileSupport(w.owner, CLIENT, { topic: "other",
      message: LONG, lang: "en" });
    expect(r).toMatchObject({ ok: true });
    expect(await kept("support-entry")).toContain("word6999");
  });
  it("are taken by the help widget", async () => {
    const f = new FormData();
    f.set("kind", "stuck");
    f.set("page", "/client");
    f.set("words", LONG);
    expect(await helpRaise(w.owner, CLIENT, f))
      .toMatchObject({ ok: true });
  });
  it("are taken by a change chat", async () => {
    const f = new FormData();
    f.set("words", `The opening hours are wrong. ${LONG}`);
    const r = await jobAct(w.owner, CLIENT, w.job, "adjustSay", f);
    expect(r).not.toMatchObject({ code: "too-long" });
  });
});

/** A chat takes words of any length, in parts: its box holds no send
 * back (5dp). */
const CHAT_BOXES = ["app/client/chat/page.tsx",
  "components/client/talk-composer.tsx",
  "components/client/talk-files.tsx"];

describe("every box a client types in", () => {
  it("of the main chat has no guard, so no send is held", () => {
    for (const f of CHAT_BOXES) {
      expect(readFileSync(resolve(import.meta.dirname, "../src", f),
        "utf8")).not.toContain("WordGuard");
    }
  });
  it("is under the guard that keeps the words and says what to do", () => {
    const src = resolve(import.meta.dirname, "../src");
    const dirs = ["components/client", "app/client", "app/support"];
    const all = dirs.flatMap((d) => (readdirSync(join(src, d),
      { recursive: true }) as string[]).filter((f) => f.endsWith(".tsx"))
      .map((f) => `${d}/${f}`));
    expect(all.length).toBeGreaterThan(20);
    const bare = all.filter((f) => {
      const t = readFileSync(join(src, f), "utf8");
      const count = (x: string) => t.split(x).length - 1;
      return count("<Textarea") > count("<WordGuard>")
        && !f.endsWith("components/client/form.tsx")
        && !CHAT_BOXES.includes(f);
    });
    expect(bare).toEqual([]);
  });
});
