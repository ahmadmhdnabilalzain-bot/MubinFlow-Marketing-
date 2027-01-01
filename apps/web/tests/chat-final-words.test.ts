// The check of each message reads the words that go out, also where an
// older message's talk changes the reply afterwards. Stand-ins only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { inTurn } from "../../../tools/lib/turn-stop.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";

it("the words checked are the words sent", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "final-"));
  const w = { speaks: false, adjust: false, made: 0 };
  const checked: string[] = [], sent: string[] = [];
  const ask = async (a: { system?: string; task: string }) => {
    const all = `${a.system}${a.task}`;
    const say = (o: object) => ({ costUsd: 0, text: JSON.stringify(o) });
    if (String(a.system).includes('"answered"')) {
      const ids = [...a.task.matchAll(/^(\S+\/m\d): /gm)].map((m) => m[1]!);
      checked.push(a.task.split("--- the reply ---\n")[1]!);
      return say({ words: "All answered.",
        answered: Object.fromEntries(ids.map((i) => [i, true])) });
    }
    if (all.includes('"settled"')) {
      if (!w.speaks) return { costUsd: 0, text: "" };
      const settled = !w.adjust;
      w.adjust = false;
      return say({ settled, words: "Drop the Sunday line." });
    }
    return say({ adjustments: w.made === 1 && all.includes("price is shown")
      ? [{ what: "shorter", where: "all", rule: "support/bar" }] : [],
    checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
      .map((m) => ({ segment: m[1], reason: "read" })) });
  };
  const session = chatSession({ run: async (r: {
    first?: string; emit(e: unknown): void }) => {
    w.made += 1;
    r.emit({ kind: "message", text: w.made === 1
      ? "The price is shown before payment." : `words ${w.made}` });
    return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
  } }, { ask, config: config(false), services: ["support"] });
  const turn = (ids: string[], texts: string[]) => inTurn({
    signal: new AbortController().signal, beat: () => {},
    message: ids.at(-1)!, messages: ids, texts }, () => withUsage(
    { job: "INT-intake-demo", dir }, () => session.run({
      first: texts.join(" "),
      emit: (e: { text: string }) => sent.push(e.text) })));
  const a = "demo/website/m1", b = "demo/website/m2";
  await turn([a], ["What is the price?"]).catch(() => {});
  // talk-calls.ts (b): the asker was silent, so its 10 minutes run on
  // through the new work
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 11 * 60_000 });
  w.speaks = true;
  w.adjust = true;
  await turn([a, b], ["What is the price?", "Do you work Sundays?"]);
  vi.useRealTimers();
  expect(w.adjust).toBe(false);
  expect(checked.at(-1)).toBe(sent.at(-1));
});

/** Two messages; the check of each finds one left out `misses` times. */
async function mended(misses: number, points = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "final-"));
  let made = 0, left = misses;
  const read = { points: [] as string[], each: [] as string[],
    review: [] as string[] };
  const sent: string[] = [];
  const ask = async (a: { system?: string; task: string }) => {
    const all = `${a.system}${a.task}`;
    const say = (o: object) => ({ costUsd: 0, text: JSON.stringify(o) });
    if (String(a.system).includes('"answered"')) {
      read.each.push(a.task.split("--- the reply ---\n")[1]!);
      const ids = [...a.task.matchAll(/^(\S+\/m\d): /gm)].map((m) => m[1]!);
      const ok = left-- <= 0;
      return say({ words: ok ? "All answered." : "Sunday is left out.",
        answered: Object.fromEntries(ids.map((i) => [i, ok])) });
    }
    if (all.includes('"settled"')) {
      read.points.push(a.task.split("--- the reply now ---\n")[1]!);
      return say({ settled: true, words: "OK to send." });
    }
    read.review.push(a.task);
    return say({ adjustments: points && made === 1
      ? [{ what: "shorter", where: "all", rule: "support/bar" }] : [],
    checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
      .map((m) => ({ segment: m[1], reason: "read" })) });
  };
  const session = chatSession({ run: async (r: {
    first?: string; emit(e: unknown): void }) => {
    made += 1;
    r.emit({ kind: "message", text: `words ${made}` });
    return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
  } }, { ask, config: config(false), services: ["support"] });
  const ids = ["demo/website/m1", "demo/website/m2"];
  const texts = ["What is the price?", "Do you work Sundays?"];
  await inTurn({ signal: new AbortController().signal, beat: () => {},
    message: ids[1]!, messages: ids, texts }, () => withUsage(
    { job: "INT-intake-demo", dir }, () => session.run({ first: "both",
      emit: (e: { text: string }) => sent.push(e.text) })))
    .catch(() => {});
  const held = path.join(dir, "held.json");
  return { read, sent, rows: fs.existsSync(held)
    ? (JSON.parse(fs.readFileSync(held, "utf8")) as unknown[]).length : 0 };
}

it("after a mend, every check reads the new words", async () => {
  const x = await mended(1);
  expect(x.sent).toHaveLength(1);
  expect(x.read.points.at(-1)).toBe(x.sent[0]);
  expect(x.read.each.at(-1)).toBe(x.sent[0]);
  // unchanged words are not read twice by the same check
  expect(new Set(x.read.points).size).toBe(x.read.points.length);
  expect(new Set(x.read.each).size).toBe(x.read.each.length);
});

it("after a pass at once, a mend is read by the review too", async () => {
  const x = await mended(1, false);
  expect(x.sent).toEqual(["words 2"]);
  expect(x.read.review.at(-1)).toContain("words 2");
  expect(x.read.each.at(-1)).toBe("words 2");
});
