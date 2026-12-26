// Cold review of the joined limit work (LEDGER 4za): words that pass an
// old ceiling are kept whole, never sliced. Each case is past the old
// number and far below the runaway guard of the record.
import { tryCounter } from "./try-counter-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
  marketingProposalGiven, type MarketingSupportDrafter,
} from "../../src/marketing";
import { confirmed } from "./support-confirm-kit";
import { marketingChatClean, marketingChatKeep }
  from "../../src/marketing/services/intake-chat-fields";
import { marketingScopeList }
  from "../../src/marketing/services/intake-chat-scope";

const FILLER = "word ";
/** Sizes in characters, each past the ceiling that used to slice. */
const PAST = { field: 900, line: 700, note: 5000, reply: 3000 };
const long = (n: number, end = "THE-END") =>
  `${FILLER.repeat(Math.ceil(n / FILLER.length))}${end}`;

describe("no old ceiling slices words", () => {
  it("keeps the client's goals and limits whole in the proposal", () => {
    const g = marketingProposalGiven([
      { text: long(PAST.field, "GOAL-END"), kind: "wish", held: false },
      { text: long(PAST.field, "LIMIT-END"), kind: "limit", held: false },
    ] as never);
    expect(g.goal).toContain("GOAL-END");
    expect(g.constraints).toContain("LIMIT-END");
  });

  it("keeps a line whole when no ceiling is named", () => {
    expect(marketingChatClean(long(PAST.note))).toContain("THE-END");
    expect(marketingChatKeep(long(PAST.note))).toContain("THE-END");
  });

  it("keeps a long deliverable line whole", () => {
    const st = { turns: [], deliverables: undefined, floor: {},
      uploads: [], service: "website" } as never;
    const r = marketingScopeList(st,
      { say: "", deliverables: [long(PAST.line, "LINE-END")] } as never, true);
    expect(r.problems).toEqual([]);
    expect(r.value?.list[0]).toContain("LINE-END");
  });
});

const world = async () => {
  const store = marketingMemoryStore();
  const env = { limit: tryCounter(), store, fallbackClient: "operator-own",
    now: () => "2026-12-20T09:00:00.000Z" };
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 1, owner: "operator-own", at: env.now() });
  await marketingFileSupport(env, { client: null, topic: "delivery",
    visitor: "v-1", email: "visitor@placeholder.example",
      message: "Where is my file?",
    lang: "en" });
  return env;
};

const sent = async (env: Awaited<ReturnType<typeof world>>) => {
  const m = await env.store.list("operator-own", "client-message");
  return m.ok ? m.records.map((x) => x.record)
    .find((r) => r.reason === "support-reply") : undefined;
};

describe("a support reply is sent whole", () => {
  const draft = (settled: boolean): MarketingSupportDrafter =>
    async () => ({ ok: true, en: long(PAST.reply, "EN-END"),
      ar: `رد: ${long(PAST.reply, "AR-END")}`, settled });

  it("when the seat settles it", async () => {
    const env = await world();
    await marketingAnswerSupport(env, draft(true));
    await confirmed(env);
    const t = (await sent(env))?.text as { en: string; ar: string };
    expect(t.en).toContain("EN-END");
    expect(t.ar).toContain("AR-END");
  });

  it("when it goes to the owner with the line about management",
    async () => {
      const env = await world();
      await marketingAnswerSupport(env, draft(false));
      await confirmed(env);
      const t = (await sent(env))?.text as { en: string; ar: string };
      expect(t.en).toContain("EN-END");
      expect(t.ar).toContain("AR-END");
      const d = await env.store.list("operator-own", "owner-decision");
      expect(d.ok && d.records[0]?.record.draft.en).toContain("EN-END");
    });
});
