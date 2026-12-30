// Who buys and why the client is stronger, in the chat (LEDGER 4zd,
// 4ze): research once before the brief, one follow-up for a vague
// answer and never a second, and a positioning held to its sources and
// shown to the client before the reviewer and Approve.
import { describe, expect, it } from "vitest";
import {
  MARKETING_CHAT_ASKED,
  marketingPositioningFaults,
} from "@payroll/contract";
import {
  marketingChatApply, marketingChatMissing, marketingIntakeChat,
  marketingPositioningProblems,
  marketingPositioningTaken, marketingPositioningUnshown,
  type MarketingResearchInput,
} from "../../../src/marketing";
import { noAnswer } from "../../../../../tools/lib/seat-silence.mjs";
import { DIFFERENCE, POSITIONING } from "./intake-positioning-fixture";
import {
  CLIENT, scriptedWith, verdicts, YES,
} from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const OPEN = { client: CLIENT, order: "o-1",
  service: "organic-social" as const };
const FINDING = { kind: "today" as const, say: "Cakes from a supermarket",
  url: "https://example.ae/cakes", readAt: "2026-12-22" };
const offer = { field: "offer", value: "Custom cakes" };

async function rig(steps: Parameters<typeof scriptedWith>[1][]) {
  const r = await t9Rig();
  const asked: MarketingResearchInput[] = [];
  const s = scriptedWith(true, ...steps);
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: verdicts(YES).reviewer, research: async (i) => {
      asked.push(i);
      return { at: "2026-12-22", findings: [FINDING], names: [] };
    } });
  expect((await chat.start(OPEN)).ok).toBe(true);
  return { chat, asked, seen: s.seen };
}
const say = (text: string, over: object = {}) => () => ({ say: text,
  ...over });

describe("the research step", () => {
  it("runs once, when the offer is known, and the agent reads it "
    + "with its source", async () => {
    const x = await rig([say("Hi"), say("Noted", { floor: [offer] }),
      say("More?")]);
    const ref = `${CLIENT}/organic-social`;
    await x.chat.reply(ref, "Custom cakes");
    await x.chat.reply(ref, "Yes");
    expect(x.asked).toHaveLength(1);
    expect(x.asked[0]!.answers["offer"]).toBe("Custom cakes");
    expect(x.seen.at(-1)!.research![0]!.source).toBe(
      "https://example.ae/cakes (read 2026-12-22)");
  });
  it("keeps a failed research as such and claims nothing", async () => {
    const r = await t9Rig();
    const s = scriptedWith(true, say("Hi"),
      say("Noted", { floor: [offer] }));
    const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
      reviewer: verdicts(YES).reviewer,
      research: async () => { throw new Error("search is down"); } });
    await chat.start(OPEN);
    const got = await chat.reply(`${CLIENT}/organic-social`, "Cakes");
    expect(got.ok && got.state.research).toMatchObject({ findings: [],
      failed: "search is down" });
  });
  it("keeps no failure for a silent researcher: asked again", async () => {
    const r = await t9Rig();
    const s = scriptedWith(true, say("Hi"),
      say("Noted", { floor: [offer] }),
      say("Noted", { floor: [offer] }));
    let calls = 0;
    const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
      reviewer: verdicts(YES).reviewer, research: async () => {
        if (++calls === 1) throw noAnswer("the seat gave no answer");
        return { at: "2026-12-22", findings: [FINDING], names: [] };
      } });
    await chat.start(OPEN);
    const ref = `${CLIENT}/organic-social`;
    expect(await chat.reply(ref, "Cakes")).toMatchObject({ ok: false,
      code: "agent-silent" });
    const again = await chat.reply(ref, "Are you there?");
    expect(again.ok && again.state.research?.failed).toBeUndefined();
    expect(calls).toBe(2);
  });
});

describe("a vague answer", () => {
  it("gets one follow-up with the research, and never a second",
    async () => {
      const vague = { field: "buyer", value: "everyone" };
      const x = await rig([say("Hi"),
        say("Noted", { floor: [offer, vague] }),
        say("Is it families or offices? Pick one or say it your way.",
          { floor: [vague] })]);
      const ref = `${CLIENT}/organic-social`;
      const first = await x.chat.reply(ref, "Cakes, for everyone");
      expect(first.ok && first.say).toContain("families or offices");
      expect(x.seen.at(-1)!.notice).toContain("ONE friendly follow-up");
      expect(first.ok && first.state.followedUp).toEqual(["buyer"]);
      const calls = x.seen.length;
      const second = await x.chat.reply(ref, "Everyone really");
      expect(second.ok).toBe(true);
      expect(x.seen.length).toBe(calls + 1);
      expect(x.seen.at(-1)!.notice).toBeUndefined();
    });
});

describe("the positioning", () => {
  const held = { floor: { buyer: { value: "Parents", at: "" },
    today: { value: "Supermarkets", at: "" } } } as never;
  it("takes the client's own answer as the source of a line", () => {
    const got = marketingPositioningTaken(held, { ...POSITIONING,
      cost: [], difference: [], proof: [] });
    expect(got.problems).toEqual([]);
    expect(got.value!.today[0]!.source).toBe("client: Supermarkets");
  });
  it("refuses a line citing a question never answered", () => {
    expect(marketingPositioningTaken(held, POSITIONING).problems.join())
      .toContain("not answered");
  });
  it("blocks the brief while there is none, and while notReady was "
    + "said and is not listed", () => {
    const st = { floor: { notReady: { value: "The app", at: "" } } };
    expect(marketingPositioningProblems(st as never)[0])
      .toContain("no positioning");
    const written = { ...st, positioning: { ...POSITIONING, notYet: [] } };
    expect(marketingPositioningProblems(written as never).join())
      .toContain("notYet is missing");
  });
  it("is read back to the client in the same words before Approve",
    () => {
      expect(marketingPositioningUnshown("Here is the list.",
        POSITIONING as never)).toEqual([DIFFERENCE]);
      expect(marketingPositioningUnshown(`Why you: ${DIFFERENCE}.`,
        POSITIONING as never)).toEqual([]);
      const st = { floor: {}, turns: [], brief: {}, benchmarks: [],
        service: "organic-social", positioning: POSITIONING } as never;
      const got = marketingChatApply(st, { say: "Shall I?",
        ready: true }, "2026-12-22T10:00:00.000Z");
      expect(!got.ok && got.problems.join()).toContain("stronger choice");
    });
});

describe("who buys and why the client is stronger", () => {
  it("is missing from a new chat until asked", () => {
    const state = { service: "organic-social", floor: {} } as never;
    for (const f of MARKETING_CHAT_ASKED) {
      expect(marketingChatMissing(state)).toContain(f);
    }
  });
});

describe("the first difference", () => {
  const line = (say: string) => ({ say, source: "client: we said so" });
  const faults = (first: string) => marketingPositioningFaults({
    buyer: { who: "Owners of small fleets", decides: "The owner",
      wants: "Less downtime", source: "client: fleet owners" },
    today: [line("They ring three garages")], cost: [line("Lost days")],
    difference: [line(first)], proof: [], notYet: [] });
  it("is never one feature of the product", () => {
    expect(faults("Your customers get their own app, unlike today"))
      .toEqual([expect.stringContaining("cannot lead")]);
    expect(faults("One complete system instead of three that do not talk"))
      .toEqual([]);
  });
});
