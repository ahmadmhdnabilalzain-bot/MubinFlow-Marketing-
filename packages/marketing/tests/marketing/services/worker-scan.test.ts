import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_WRITING_METHODS } from "../../../src/marketing";

const SRC = new URL("../../../src/marketing/", import.meta.url).pathname;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p)
      : p.endsWith(".ts") ? [p] : [];
  });
}

const CALL = new RegExp(`\\.(${MARKETING_WRITING_METHODS.join("|")})\\(`);
const ALLOWED = ["services/worker-carry.ts"];
/** The client chat's own `reply`, in files that hold no connector. */
const CHAT = /\b(?:chat|d2|this)\.reply\(/g;
const ours = (f: { name: string; text: string }) =>
  /^services\/intake-(?:chat|confirm)\.ts$/.test(f.name)
    && !/connector/i.test(f.text) ? f.text.replace(CHAT, "") : f.text;

describe("nothing else writes", () => {
  const all = files(SRC).map((f) => ({ name: relative(SRC, f),
    text: readFileSync(f, "utf8") }));
  it("finds the package's files", () => {
    expect(all.length).toBeGreaterThan(40);
    expect(all.some((f) => f.name === ALLOWED[0])).toBe(true);
  });
  it("lets no other file call a writing operation of a connector", () => {
    const callers = all.filter((f) => CALL.test(ours(f)))
      .map((f) => f.name);
    expect(callers).toEqual(ALLOWED);
  });
  it("planted: only the chat's own reply passes, and no other call", () => {
    const at = (text: string, name = "services/intake-confirm.ts") =>
      CALL.test(ours({ name, text }));
    expect(at("return d2.reply(client, typed);")).toBe(false);
    expect(at("return d2.publish(post);")).toBe(true);
    expect(at("connector; d2.reply(c);")).toBe(true);
    expect(at("d2.reply(c);", "services/support.ts")).toBe(true);
  });
  it("lets no other service file name the worker capability", () => {
    const named = all.filter((f) => f.name.startsWith("services/")
      && /MarketingWorkerCapability|capabilities\.worker/.test(f.text))
      .map((f) => f.name).sort();
    expect(named).toEqual(["services/worker-carry.ts",
      "services/worker-clients.ts", "services/worker-one.ts",
      "services/worker-run.ts",
      "services/worker.ts"]);
  });
  it("hands the capability to a connector only from the worker", () => {
    const text = all.find((f) => f.name === ALLOWED[0])!.text;
    const calls = text.match(new RegExp(CALL.source, "g")) ?? [];
    expect(calls.length).toBeGreaterThan(5);
    expect(text.match(/\(cap,/g)?.length).toBe(calls.length);
  });
  it("keeps the capability out of the other services' reach", () => {
    const hosts = all.filter((f) => /capabilities\.worker|\.worker\b/
      .test(f.text) && !f.name.startsWith("services/")).map((f) => f.name);
    expect(hosts.sort()).toEqual([]);
  });
});
