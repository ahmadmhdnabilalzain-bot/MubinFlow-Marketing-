// The check of each message reads the words that go out, also where an
// older message's talk changes the reply afterwards. Stand-ins only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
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
  w.speaks = true;
  w.adjust = true;
  await turn([a, b], ["What is the price?", "Do you work Sundays?"]);
  expect(checked.at(-1)).toBe(sent.at(-1));
});
