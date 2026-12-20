// A stand-in for the Claude command, for the dry run and the tests of
// the door A/B: it spends nothing. A maker's message gets a short text;
// the judge's message gets a JSON verdict that names answer 1.
import { EventEmitter } from "node:events";
import { PassThrough, Writable } from "node:stream";

const IDS = { sonnet: "claude-sonnet-5-5", opus: "claude-opus-5-5",
  haiku: "claude-haiku-5-5" };

export const FAKE_TEXT = "A plain answer in words. ".repeat(12).trim();

/** A spawn stand-in: `textOf(message)` is the reply. */
export function fakeSeat(textOf = (m) => m.includes('"stronger"')
  ? JSON.stringify({ stronger: 1, why: ["one", "two", "three"],
    faults: { 1: [], 2: ["a fault"] } }) : FAKE_TEXT) {
  return (_cmd, args) => {
    const model = IDS[args[args.indexOf("--model") + 1]];
    const p = new EventEmitter();
    p.stdout = new PassThrough(); p.stderr = new PassThrough();
    let got = "";
    p.stdin = new Writable({ write(b, _e, cb) { got += b; cb(); },
      final(cb) {
        const msg = JSON.parse(got.trim().split("\n")[0]);
        const text = textOf(msg.message.content.at(-1).text);
        p.stdout.end(`${JSON.stringify({ type: "result", result: text,
          is_error: false, total_cost_usd: 0, session_id: "dry-run",
          usage: { input_tokens: 10, output_tokens: 20,
            cache_read_input_tokens: 5, cache_creation_input_tokens: 7 },
          modelUsage: { [model]: {} } })}\n`);
        p.emit("close", 0);
        cb();
      } });
    return p;
  };
}
