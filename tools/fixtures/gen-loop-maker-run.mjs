// One process of the one-maker proof (gen-loop-one-maker.test.mjs): a
// job's run whose judge never takes the thing, with random pauses. Each
// vendor call is logged to `calls`. `hang`: the step it never returns
// from, so that the test kills the run there.
import fs from "node:fs";
import { openGate } from "../lib/pre-make.mjs";
import { generate } from "../lib/gen-loop.mjs";
import { config, fakeModel, job } from "../lib/gen-loop-testkit.mjs";
import { had, ruled } from "../lib/had-testkit.mjs";

const [dir, calls, hang = ""] = process.argv.slice(2);
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const random = () => pause(Math.random() * 30);
const stop = async (step) => {
  if (hang !== step) return random();
  fs.writeFileSync(`${calls}.hung`, step);
  return pause(600_000);
};
const judged = (c) => String(c.task).includes("--- the made thing ---");
const fake = fakeModel({
  review: (c) => JSON.stringify({ adjustments: judged(c)
    ? [{ what: "bent", where: "left", rule: "bar" }] : [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) }),
  adjust: () => JSON.stringify({ outcomes: [{ index: 0, status:
    "applied", reason: "moved" }], text: "draft v2" }),
  confirm: () => '{"settled":false,"words":"Still bent."}',
  rule: () => ruled("It is used as it stands.", false),
  have: () => had("I have it."), ack: () => had("I have it."),
});
const model = async (c) => {
  await stop(judged(c) ? "judge" : "seat");
  return fake(c);
};
await generate(job({ kind: "picture", madeBy: "web-developer",
  premakeConfig: openGate() }), { config: config(false), model,
  folder: { dir, job: "INT-one" }, render: async () => {
    fs.appendFileSync(calls, `${process.pid}\n`);
    await stop("render");
    return { content: "made", model: "m",
      files: [{ name: "x.png", bytes: Buffer.from("x") }] };
  } }).then(() => console.log("delivered"), () => console.log("held"));
