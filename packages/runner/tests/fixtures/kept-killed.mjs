// One seat in its own process: it asks, files the answer and, told to
// die, is killed before it ends. Each purchase is one line in `paid`.
import fs from "node:fs";
import path from "node:path";
import { command } from "../../../../tools/lib/paid-answers.mjs";
import { withUsage } from "../../../../tools/lib/usage.mjs";

const [seat, root, die] = process.argv.slice(2);
const { keptAnswer } = await import("../../src/kept-answer.ts");
const bought = async (what) => {
  fs.appendFileSync(path.join(root, "paid"), `${seat}\n`);
  await new Promise((r) => setTimeout(r, 200));
  return what;
};

/** The watch and the sorter as the app runs them, their model stood in
 * for; a council seat and the picture reader by their own helper. */
const seats = {
  watch: async () => {
    const { runnerMailReader } = await import("../../src/intake-watch.ts");
    const session = { run: async (r) => {
      await bought();
      await r.dispatch("reading",
        { ok: true, lost: false, reason: "", words: "fine" });
      return { reason: "finished", turns: 1, costMicros: 5, usage: {
        inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
    } };
    await runnerMailReader({ session, limits: { maxSeconds: 30,
      maxTurns: 2, maxCostMicros: 1000 } }, { calls: 0, failed: 0,
      turns: 0, costMicros: 0, perCall: [] })({ client: "demo",
      mail: "hello", figures: [], job: "INT-intake-demo",
      role: "account-manager", service: "website" });
  },
  sorter: async () => {
    const { modelSorter } = await import("../../src/sorter.ts");
    await modelSorter(async () => bought('{"kinds":["fact"]}'))
      .sort("demo", { statements: ["We fit kitchens."], textHash: "h" });
  },
};
const other = () => keptAnswer({ client: "demo", seat },
  () => bought("yes"), (t) => t === "yes");

await command(() => withUsage({ job: "INT-intake-demo", step: seat,
  role: "r", root }, async () => {
  await (seats[seat] ?? other)();
  if (die === "die") process.kill(process.pid, "SIGKILL");
}));
