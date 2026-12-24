// One process of the lock proof (gen-loop-tries.test.mjs): makes the same
// thing as its twin, slowly, and logs each vendor call to `calls`.
import fs from "node:fs";
import { openGate } from "../lib/pre-make.mjs";
import { generate } from "../lib/gen-loop.mjs";
import { config, fakeModel, job } from "../lib/gen-loop-testkit.mjs";

const [dir, calls] = process.argv.slice(2);
const seat = fakeModel({ review: (c) => JSON.stringify({ adjustments: [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) }) });
const r = await generate(job({ kind: "picture", madeBy: "gateway",
  premakeConfig: openGate(), shelf: { dir, take: true } }),
{ config: config(false), model: seat, render: async () => {
  fs.appendFileSync(calls, `${process.pid}\n`);
  await new Promise((done) => setTimeout(done, 1500));
  return { content: "made once", model: "m", route: "fal",
    files: [{ name: "x.png", bytes: Buffer.from("x") }] };
} });
console.log(r.content);
