// W-T5 live run (LEDGER 4sk, 4kg): the intake reader (sdkSee) and the
// sorter (sdkAsk), each one real call through the door. Cap USD 0.5.
//   MF_JOBS_ROOT=<dir> node --import tsx lab/w-t5/live.mts
import fs from "node:fs";
import path from "node:path";
import { sdkSee } from "../../packages/intake-reader/src/sdk-see";
import { sdkAsk } from "../../packages/runner/src/sorter";
import { readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";

const root = process.env["MF_JOBS_ROOT"] as string;
const dir = path.join(root, "internal", "INT-intake-w-t5");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 0.5);
const ctx = { job: "INT-intake-w-t5", step: "intake-chat", root,
  role: "client-onboarding", preBrief: true };

const seen = await withUsage(ctx, () => sdkSee()({
  system: "You read a client's paper and answer in one short sentence.",
  prompt: "What business is this?", parts: [], signal:
    new AbortController().signal, maxCostMicros: 300_000 } as never));
const sorted = await withUsage(ctx, () => sdkAsk()(
  "Answer with one word: fact or wish.",
  "We want a bigger site next year."));
const lines = readUsageRaw(dir).filter((l: any) => l.outcome !== "pending");
const out = ["W-T5 live run, 2026-12-20", "",
  `reader: ${String(seen.text).slice(0, 120)}`,
  `sorter: ${String(sorted).slice(0, 60)}`, "", "TRACE",
  ...lines.map((l: any) => `${l.agent} ${l.step} ${l.model} USD `
    + `${l.costUsd} rules ${l.rules.version} (${l.rules.modules.map(
      (m: any) => m.id).join(", ")}) brief ${JSON.stringify(l.brief)} `
    + `packs ${l.packs.length} delivered ${l.delivered}`), ""].join("\n");
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname),
  "trace.txt"), out);
console.log(out);
