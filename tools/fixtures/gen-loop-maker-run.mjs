// One process of the one-maker proof (gen-loop-one-maker.test.mjs): a
// job's run whose judge never takes the thing, with random pauses. Each
// vendor call is logged to `calls`. `hang`: the step it never returns
// from, so that the test kills the run there. The make is bought through
// the paid door, as every real road's is: a job sent is collected.
import fs from "node:fs";
import path from "node:path";
import { paidCall } from "../lib/paid-call.mjs";
import { jobKey } from "../lib/paid-jobs.mjs";
import { placeNow } from "../lib/paid-place.mjs";
import { openGate } from "../lib/pre-make.mjs";
import { generate } from "../lib/gen-loop.mjs";
import { config, fakeModel, job } from "../lib/gen-loop-testkit.mjs";
import { had, ruled } from "../lib/had-testkit.mjs";

// `words`: this run's own wording of the work at the one `place`
const [dir, calls, hang = "", words, place = words && "board",
  id] = process.argv.slice(2);
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const random = () => pause(Math.random() * 30);
const stop = async (step) => {
  if (hang !== step) return random();
  fs.writeFileSync(`${calls}.hung`, step);
  return pause(600_000);
};
const judged = (c) => String(c.task).includes("--- the made thing ---");
const fake = fakeModel({
  // ACCEPT: the judge takes the thing
  review: (c) => JSON.stringify({ adjustments: judged(c) && !process.env.ACCEPT
    ? [{ what: "bent", where: "left", rule: "bar" }] : [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) }),
  adjust: () => JSON.stringify({ outcomes: [{ index: 0, status:
    "applied", reason: "moved" }],
  // a new sheet each mend, so that it buys
  text: `draft ${Math.random()}` }),
  confirm: () => '{"settled":false,"words":"Still bent."}',
  rule: () => ruled("It is used as it stands.", false),
  have: () => had("I have it."), ack: () => had("I have it."),
});
const model = async (c) => {
  await stop(judged(c) ? "judge" : "seat");
  return fake(c);
};
// the vendor: `send` is the purchase, `look` the wait for its file
const render = async () => {
  const got = await paidCall({ jobs: path.join(dir, "paid-jobs"),
    key: jobKey(placeNow()), piece: "the made thing", kind: "json",
    send: async () => {
      fs.appendFileSync(calls, `${process.pid}\n`);
      return { job: `vendor-${process.pid}` };
    },
    look: async () => {
      await stop("render");
      return { state: "done", files: [Buffer.from("{}")] };
    } });
  if (got.state !== "done") throw new Error(got.why);
  return { content: "made", model: "m", paidRecords: [got.record],
    files: [{ name: "x.png", bytes: Buffer.from("x") }] };
};
await generate(job({ kind: "picture", madeBy: "web-developer",
  premakeConfig: openGate(), ...(words ? { task: words, place } : {}),
  ...(id ? { id } : {}) }), { config: config(false), model,
  folder: { dir, job: "INT-one" }, render })
  .then(() => console.log("delivered"), () => console.log("held"));
