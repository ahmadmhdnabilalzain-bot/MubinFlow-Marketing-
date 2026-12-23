// FIX-CD live run (LEDGER 4kg): the creative-director seat drafts one
// review note on a realistic UAE social post through the door. The
// review hold stays on (4ts): the draft stops at "review held". Cap
// USD 0.30 (round 2). Scratch order copied from a lab fixture, never jobs/.
//   node lab/pool-fix-cd/live.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, "..", "w-flow-make");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool-fix-cd-"));
fs.cpSync(path.join(fixture, "docs"), path.join(root, "docs"),
  { recursive: true });
fs.copyFileSync(path.join(fixture, "order.json"),
  path.join(root, "order.json"));
const dir = path.join(root, "internal", "INT-pool-fix-cd");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 0.3);

const post = "Instagram post for Nakhla Bakery, Dubai: a photo of a "
  + "date-and-cardamom loaf on a marble counter in morning light. "
  + "English caption: 'Warm from the oven at 7 a.m.' Arabic caption in "
  + "formal Arabic: 'خبز دافئ كل صباح'. Offer line: none.";
const task = "Draft the creative director's review note on this social "
  + "post, for the client file. Cover: your verdict on idea and craft "
  + "first, then the Arabic and the picture; what the client may ask "
  + "for next (rounds and approval timing for a social piece); and the "
  + "next step. Keep it under 220 words. Post: " + post;

const r = await withUsage({ job: "INT-pool-fix-cd", step: "review-note",
  role: "creative-director", root, order: "nakhla-site" },
() => claudeAsk({ model: "claude-sonnet-5-5", system: "You are the "
  + "creative director of a UAE marketing agency.", task }));
const lines = readUsageRaw(dir).filter((l) => l.outcome !== "pending");
const cost = lines.reduce((a, l) => a + (l.costUsd || 0), 0);
const text = ["FIX-CD live run, 2026-12-20: creative-director seat, one "
  + "review note draft on a UAE social post (scratch order, hold on).",
"", "POST", post, "", "DRAFT", r.text.trim(), "",
`USAGE: ${lines.length} call, USD ${cost.toFixed(4)} (cap 0.30)`,
"STATUS: review held (4ts); no verdict was filed.", ""].join("\n");
fs.writeFileSync(path.join(here, "..", "..", "docs", "verification",
  "pool-fix-cd.txt"), text);
console.log(text);
