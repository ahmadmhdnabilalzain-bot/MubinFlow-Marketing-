// A journey reaches no real model (4sm): its seats are recorded. One
// that did passed on a machine with a signed-in Claude and failed on a
// machine without, for reasons nobody could see. Here every start of
// the Claude command is refused, and the test file that asked for one
// fails by name, even when the code that asked swallowed the refusal.
import { afterAll } from "vitest";
import { useSpawn } from "../../tools/lib/claude-spawn.mjs";

const asked: string[] = [];

if (process.env["MF_LIVE_SEARCH"] !== "1") {
  useSpawn((_command: string, args: string[]) => {
    const model = args[args.indexOf("--model") + 1];
    const from = (new Error().stack ?? "").split("\n")
      .filter((l) => !/node_modules|claude-spawn|no-live-model/.test(l))
      .slice(1, 9).map((l) => l.trim().replace(/^at /, "")).join(" < ");
    asked.push(`${model}: ${from}`);
    throw new Error("a journey asked for a real model call");
  });
  afterAll(() => {
    if (asked.length) throw new Error(`${asked.length} real model call(s) `
      + `asked for; give the journey a stand-in:\n${
        [...new Set(asked)].join("\n")}`);
  });
}
