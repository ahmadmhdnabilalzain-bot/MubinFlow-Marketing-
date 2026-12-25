// Ours against a plain Claude, over the clients of a round already run,
// judged blind. From the repository root:
//   node --import tsx packages/e2e-agency/src/practice/compare.ts today
import {
  existsSync, readdirSync, readFileSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { marketingIntakeSet } from "@payroll/marketing/marketing";
import type { MarketingIntakeService } from "@payroll/contract";
import {
  filedText, PRIVATE_DIR, readFiled, ROUND_DIR, unfiled,
} from "../../../../tools/lib/practice-gate.mjs";
import { modelAsk, newSpend } from "./ask";
import { outsiders } from "./sessions";
import { PRICE_RULE } from "./judge";
import type { PracticeClient } from "./client";
import { converse, type Record } from "./converse";
import { plainInterview } from "./plain";
import { SONNET, OPUS }
  from "../../../../tools/lib/claude-pair.mjs";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const label = process.argv[2] ?? "today";
const DIR = path.join(ROOT, PRIVATE_DIR, label);
const session = outsiders();
const ask = modelAsk(session);

const Which = z.enum(["A", "B", "tie"]);
const Blind = z.object({ betterConversation: Which,
  moreCompleteBrief: Which, whyConversation: z.string(),
  whyBrief: z.string() });

const RULES = "Two different interviewers held an onboarding chat with "
  + "the same client of a marketing agency in the United Arab Emirates, "
  + "and each filed a brief. You know nothing about who they are. Judge "
  + "by meaning, from the client's side included: which was the better "
  + "conversation (an open, natural one that understood the business, "
  + "built on answers and left a real person willing to pay), and which "
  + "brief leaves less to guess when building what was ordered. "
  // only one side has an approval step, so the ending is not counted
  + "One side has a button to approve and pay and the other does not: "
  + "do not count how either talk ended, or any offer to approve. "
  + PRICE_RULE;

const page = (r: Record) => [
  r.turns.map((t) => `${t.from}: ${t.text}`).join("\n"),
  `Filed: ${JSON.stringify(r.filed.brief)}`].join("\n\n");

const keptTalk = (file: string) => (unfiled(JSON.parse(
  readFileSync(file, "utf8"))) as { plain: Record }).plain;

async function one(client: PracticeClient, i: number) {
  const ours = (unfiled(JSON.parse(readFileSync(path.join(DIR,
    `${client.id}.json`), "utf8"))) as { record: Record }).record;
  const set = marketingIntakeSet(client.service as MarketingIntakeService);
  const spend = newSpend();
  const filed = path.join(DIR, `${client.id}.plain.json`);
  // a filed plain talk is judged again, not held again
  const plain = existsSync(filed) ? keptTalk(filed)
    : await converse({ ask, playerModel: SONNET, spend,
      client, interview: plainInterview(session, SONNET,
        spend, `their ${set.name.en.toLowerCase()} done`) });
  // ours is A for every other client, so the judge cannot learn a side
  const oursIs = i % 2 === 0 ? "A" : "B";
  const [a, b] = oursIs === "A" ? [ours, plain] : [plain, ours];
  const v = await ask({ model: OPUS, spend: newSpend(),
    name: "comparison", shape: Blind, system: RULES,
    first: [`The client's side:\n${JSON.stringify(client)}`,
      `Interviewer A:\n${page(a)}`, `Interviewer B:\n${page(b)}`]
      .join("\n\n") });
  const who = (x: "A" | "B" | "tie") => x === "tie" ? "tie"
    : x === oursIs ? "ours" : "plain";
  writeFileSync(path.join(DIR, `${client.id}.plain.json`),
    filedText({ plain, oursIs, verdict: v }));
  const out = { clientId: client.id, conversation:
    who(v.betterConversation), brief: who(v.moreCompleteBrief) };
  console.log(JSON.stringify(out));
  return out;
}

const run = new Set(readdirSync(DIR));
const clients = (readFiled(ROOT).clients as unknown as
  { client: PracticeClient }[]).map((c) => c.client)
  .filter((c) => run.has(`${c.id}.json`));
const done = await Promise.allSettled(clients.map(one));
const results = done.flatMap((d, i) => {
  if (d.status === "fulfilled") return [d.value];
  console.error(`NOT COMPARED ${clients[i]!.id}: ${String(d.reason)}`);
  return [];
});
writeFileSync(path.join(ROOT, ROUND_DIR, `${label}-against-plain.json`),
  filedText(results));
