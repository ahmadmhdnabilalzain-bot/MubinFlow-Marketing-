// An answer of a session with no tools is kept once its reader took it: a
// run that died after that is not sold the same request again.
import {
  mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { command } from "../../../tools/lib/paid-answers.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { keptAnswer } from "../src/kept-answer";

const root = mkdtempSync(path.join(tmpdir(), "kept-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const files = (d: string): string[] => readdirSync(d,
  { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? files(path.join(d, e.name)) : [path.join(d, e.name)]);

let paid = 0;
const pay = (text: string) => async () => {
  paid += 1;
  return text;
};
const took = (t: string) => t.length > 0;
/** One process run of the step `step`. */
const run = <T>(step: string, fn: () => Promise<T>) => command(() =>
  withUsage({ job: "INT-kept", step, role: "r", root }, fn)) as Promise<T>;
const ask = { client: "demo", system: "s", prompt: "p" };

describe("a kept answer", () => {
  it("is not bought again after a death that follows it", async () => {
    paid = 0;
    await run("a", async () => {
      await keptAnswer(ask, pay("yes"), took);
    });
    await expect(run("a", async () => {
      expect(await keptAnswer(ask, pay("no"), took)).toBe("yes");
      throw new Error("died");
    })).rejects.toThrow("died");
    expect(paid).toBe(1);
  });

  it("is never kept where its reader did not take it", async () => {
    paid = 0;
    await run("b", () => keptAnswer(ask, pay(".."), () => false));
    await run("b", () => keptAnswer(ask, pay("yes"), took));
    expect(paid).toBe(2);
  });

  it("is another question for another client or words", async () => {
    paid = 0;
    await run("c", () => keptAnswer(ask, pay("one"), took));
    await run("c", () =>
      keptAnswer({ ...ask, client: "other" }, pay("two"), took));
    await run("c", () =>
      keptAnswer({ ...ask, prompt: "q" }, pay("three"), took));
    expect(paid).toBe(3);
  });

  it("is bought anew once after two passes that throw and buy nothing",
    async () => {
      paid = 0;
      const pass = () => run("d", async () => {
        await keptAnswer(ask, pay("yes"), took);
        throw new Error("reader broke");
      }).catch(() => {});
      for (let n = 0; n < 6; n += 1) await pass();
      expect(paid).toBe(2);
    });

  it("is bought each time where no job names a folder", async () => {
    paid = 0;
    await keptAnswer(ask, pay("yes"), took);
    await keptAnswer(ask, pay("yes"), took);
    expect(paid).toBe(2);
  });

  it("is asked once more where it was lost on the way", async () => {
    paid = 0;
    await run("e", () => keptAnswer(ask, async () => {
      paid += 1;
      throw new Error("lost in flight");
    }, took)).catch(() => {});
    for (let n = 0; n < 3; n += 1) {
      await run("e", () => keptAnswer(ask, pay("yes"), took));
    }
    expect(paid).toBe(2);
  });

  it("sets an unreadable answer aside and says so once", async () => {
    paid = 0;
    const bad = { ...ask, prompt: "aside" };
    const before = new Set(files(root));
    await run("aside", () => keptAnswer(bad, pay("yes"), took));
    const at = files(root).filter((x) => !before.has(x)
      && x.endsWith(".json"));
    expect(at).toHaveLength(1);
    for (const f of at) writeFileSync(f, "{ cut");
    const said = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (let n = 0; n < 3; n += 1) {
      await run("aside", () => keptAnswer(bad, pay("yes"), took));
    }
    expect(paid).toBe(2);
    expect(said).toHaveBeenCalledTimes(1);
    expect(files(root).some((x) => x.includes(".unreadable-"))).toBe(true);
    said.mockRestore();
  });

  it("buys anew over a kept answer cut in half", async () => {
    paid = 0;
    const cut = { ...ask, prompt: "cut" };
    await run("cut", () => keptAnswer(cut, pay("yes"), took));
    for (const f of files(root).filter((x) => x.includes("answers"))) {
      writeFileSync(f, readFileSync(f, "utf8").slice(0, 40));
    }
    await expect(run("cut", () => keptAnswer(cut, pay("yes"), took)))
      .resolves.toBe("yes");
  });

  it("is bought once by two workers at once", async () => {
    paid = 0;
    const slow = async () => {
      paid += 1;
      await new Promise((r) => setTimeout(r, 50));
      return "yes";
    };
    await Promise.all([1, 2].map(() => run("two",
      () => keptAnswer({ ...ask, prompt: "two" }, slow, took))));
    expect(paid).toBe(1);
  });

  it("is bought twice for two clients with the same words", async () => {
    paid = 0;
    await run("two-clients", () => keptAnswer(ask, pay("one"), took));
    await run("two-clients", () =>
      keptAnswer({ ...ask, client: "b" }, pay("two"), took));
    expect(paid).toBe(2);
  });
});
