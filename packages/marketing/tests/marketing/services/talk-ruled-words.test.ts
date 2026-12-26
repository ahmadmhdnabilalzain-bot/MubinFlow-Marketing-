// A manager's change reaches the maker: for each kind of talk whose act is
// a task, that task holds the ruling whole or says where the whole of it
// is, and names the refused work ahead of anything that can be cut.
import { describe, expect, it } from "vitest";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { marketingActAsk } from
  "../../../src/marketing/services/talks-acted";

const SHORT = "Say the price first.";
const LONG = `${"Put the price in the first line. ".repeat(90)}The end.`;
const AT = { now: "2026-12-06T09:00:00.000Z", period: "2026-12" };

const talk = (channel: string, ruled: string) => ({ id: "talk-1",
  client: "c1", channel, asker: "copywriter", to: "marketing-strategist",
  askerTask: "a1", consultTask: "c1", state: "confirmed",
  ref: { artifact: "research-dossier", version: 1 },
  turns: [{ by: "marketing-strategist", kind: "answer", at: AT.now,
    text: "The old words refused." },
  { by: "managing-director", kind: "ruling", at: AT.now, text: ruled }],
}) as unknown as MarketingTalk;

async function placed(t: MarketingTalk) {
  let todo = "";
  const tx = {
    list: async () => ({ ok: true, records: [{ record: {
      envelope: { artifact: "research-dossier", version: 1 } } }] }),
    get: async (_c: string, what: string) => what === "meeting"
      ? { ok: true, record: { id: "talk", client: "c1", kind: "ideas",
        agenda: "the offer", chair: "marketing-strategist", refs: [],
        period: "2026-12", proposed: { decisions: ["Lead with tea."],
          actions: [] } } }
      : { ok: false, code: "not-found" },
    create: async (_c: string, _k: string, r: { todo: string }) => {
      todo = r.todo;
      return { ok: true };
    } };
  // the chair's turn is placed under its own id, once all have spoken
  const again = t.channel === "meeting-decisions" ? "redo-1" : undefined;
  expect(await marketingActAsk(tx as never, t, AT, [], again)).toBe(true);
  return todo;
}

/** Each kind, and what of the refused work its task names. */
const KINDS: [string, string][] = [
  ...["consult", "escalation", "council", "hand-over", "review-point",
    "return", "override"].map((c): [string, string] =>
    [c, "version 1 of research-dossier"]),
  ["attempt-judge", "The old words refused."],
  ["lesson", "The old words refused."],
  ["meeting-action", "The old words refused."],
  ["meeting-decisions", "Lead with tea."],
];

describe("the maker's task after a ruling", () => {
  it.each(KINDS)("%s: the ruling whole and the old work", async (c, old) => {
    const todo = await placed(talk(c, SHORT));
    expect(todo).toContain(SHORT);
    expect(todo).toContain(old);
  });
  it.each(KINDS)("%s: too long to fit, the talk is named", async (c, old) => {
    const todo = await placed(talk(c, LONG));
    expect(todo.length).toBeLessThanOrEqual(2000);
    expect(todo).toContain("`talk_read` (talk \"talk-1\")");
    expect(todo).toContain(old);
  });
  it("a long refused work is named where it is, never cut", async () => {
    const t = talk("attempt-judge", SHORT);
    t.turns[0]!.text = LONG;
    const todo = await placed(t);
    expect(todo).toContain("read the whole of it with `talk_read`");
    expect(todo).toContain(SHORT);
    expect(todo).not.toContain("Put the price in the first line.");
  });
});
