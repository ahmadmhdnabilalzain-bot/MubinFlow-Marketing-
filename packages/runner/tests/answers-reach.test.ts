// LEDGER 5dq: every answer reaches everyone the list names. The test
// walks the list itself (all five services, each line, each reader):
// the task that seat gets holds the client's answer in their words.
import { expect, test } from "vitest";
import {
  marketingAnswerLines, marketingAnswersBlock, type MarketingAnswersChat,
  MARKETING_ARTIFACTS,
} from "@payroll/contract";
import { storedAnswers } from "../src/pack-scope";
import { TASK, fakeHost, make, scripted } from "./kit";

const SERVICES = ["website", "logo-identity", "organic-social",
  "paid-social", "search-optimisation"];

/** A confirmed chat that answered every line, each in its own
 * message, the message saying more than the recorded value. */
function chatOf(service: string): MarketingAnswersChat {
  const lines = marketingAnswerLines(service);
  return { service, status: "handed-over",
    floor: Object.fromEntries(lines.map((l, n) => [l.field,
      { value: `value-${l.field}-z`, said: String(n) }])),
    turns: lines.map((l) => ({ from: "client",
      text: `My own words on ${l.field}: value-${l.field}-z, `
        + `exactly so (${l.id}).` })) };
}

const readersOf = (service: string, usedBy: string[]) => usedBy
  .map((u) => u.split("/") as [string, string])
  .filter(([s]) => s === service || s === "all").map(([, step]) => step);

test("every line reaches every reader the list names for it", () => {
  const lost: string[] = [];
  let pairs = 0;
  for (const service of SERVICES) {
    const chat = chatOf(service);
      for (const l of marketingAnswerLines(service)) {
      for (const step of readersOf(service, l.usedBy)) {
        pairs += 1;
        const got = marketingAnswersBlock([chat], step);
        const n = marketingAnswerLines(service)
          .findIndex((x) => x.field === l.field);
        if (!got.includes(`: value-${l.field}-z`)
          || !got.includes(chat.turns[n]!.text)) {
          lost.push(`${service} ${l.id} -> ${step}`);
        }
      }
    }
  }
  expect(pairs).toBeGreaterThan(100);
  expect(lost).toEqual([]);
});

test("a dropped answer is seen", () => {
  const chat = chatOf("website");
  const l = marketingAnswerLines("website")
    .find((x) => readersOf("website", x.usedBy).length > 0)!;
  delete chat.floor[l.field];
  const step = readersOf("website", l.usedBy)[0]!;
  expect(marketingAnswersBlock([chat], step))
    .not.toContain(`: value-${l.field}-z`);
});

test("an unconfirmed chat gives nothing", () => {
  expect(marketingAnswersBlock(
    [{ ...chatOf("website"), status: "open" }], null)).toBe("");
});

// readers the list names that no step or artifact of the code carries
const known = new Set<string>(MARKETING_ARTIFACTS.map((a) => a.id));

// these are delivered by host writers, not as runner artifacts; a new
// one has to be given a step or added here with its door
const NOT_ARTIFACTS = ["ads-order", "community-report", "logo-kit",
  "search-audit", "search-set", "site-audit", "site-build"];

test("a reader that is no artifact is one of the named ones", () => {
  const not = new Set(SERVICES.flatMap((service) =>
    marketingAnswerLines(service).flatMap((l) =>
      readersOf(service, l.usedBy).filter((s) => !known.has(s)))));
  expect([...not].sort()).toEqual(NOT_ARTIFACTS);
});

// the same walk through the real runner: what the seat is sent
const storeOf = (chat: MarketingAnswersChat) => ({
  list: async () => ({ ok: true, records: [{ record: chat }] }),
  get: async () => ({ ok: false }),
}) as unknown as Parameters<typeof storedAnswers>[0];

test("the runner sends each artifact's seat the answers", async () => {
  const lost: string[] = [];
  let runs = 0;
  for (const service of SERVICES) {
    const chat = chatOf(service);
    const lines = marketingAnswerLines(service);
    const wanted = new Map<string, number[]>();
    lines.forEach((l, n) => readersOf(service, l.usedBy)
      .filter((s) => known.has(s))
      .forEach((s) => wanted.set(s, [...wanted.get(s) ?? [], n])));
    for (const [artifact, rows] of wanted) {
      const agent = MARKETING_ARTIFACTS.find((a) => a.id === artifact)!
        .producer;
      const s = scripted(async () => undefined);
      const { runner } = make(s, undefined, undefined,
        { answers: storedAnswers(storeOf(chat)) });
      await runner.run(TASK.client, { tools: fakeHost().host,
        task: { ...TASK, agent, artifact } as typeof TASK });
      const first = s.seen[0]?.first ?? "";
      runs += 1;
      for (const n of rows) {
        const l = lines[n]!;
        if (!first.includes(`: value-${l.field}-z`)
          || !first.includes(chat.turns[n]!.text)) {
          lost.push(`${service} ${l.id} -> ${artifact}`);
        }
      }
    }
  }
  expect(runs).toBeGreaterThan(50);
  expect(lost).toEqual([]);
}, 300_000);
