// Two tasks of one agent running side by side, in each kind of talk
// besides the hand-over (talk-share-a.test.ts): no talk is lost, left
// without its document's point, or ended without its own confirmation.
import { marketingPointWords } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { CLIENT } from "./m2a-kit";
import {
  MAKER, REVIEWER, SIGNER, block, decide, docOfB, moveOf, note, review,
  rigB, seat, talks,
} from "./talk-share-b-kit";

/** Every talk of the channel has its point in the document, once. */
async function matched(r: Awaited<ReturnType<typeof rigB>>,
  channel: string) {
  const points = ((await docOfB(r, 1)).record.envelope.ledger ?? [])
    .map((p) => `${p.id}: ${marketingPointWords(p)}`).sort();
  const asked = (await talks(r, channel)).map((t) => t.question).sort();
  return { points, asked };
}

describe("side by side", () => {
  it("consult: each task's talk is its own and closes on its own",
    async () => {
      const r = await rigB();
      const one = await seat(r, MAKER, "submit", 1);
      const two = await seat(r, MAKER, "submit", 1);
      const got = await Promise.all([
        one("consult", { to: [REVIEWER], question: "Which tone?" }),
        two("consult", { to: [REVIEWER], question: "Which channel?" })]);
      expect(got.map((x) => x.ok)).toEqual([true, true]);
      const open = await talks(r, "consult");
      expect(open).toHaveLength(2);
      for (const t of open) {
        const there = await moveOf(r, t.id, REVIEWER);
        expect((await there.call("consult_answer", { consult: t.id,
          answer: `On ${t.question}` })).ok).toBe(true);
      }
      await Promise.all((await talks(r, "consult")).map(async (t) => {
        const back = await moveOf(r, t.id, MAKER);
        expect((await back.call("talk_close", { talk: t.id, settled: true,
          words: `I act on ${t.question}` })).ok).toBe(true);
      }));
      expect((await talks(r, "consult")).map((t) => t.state))
        .toEqual(["confirmed", "confirmed"]);
    });

  it("review point: one talk for each point kept, none left over",
    async () => {
      const r = await rigB();
      const got = await Promise.all([
        review(r, 1, { points: [block("p-1")] }),
        review(r, 1, { points: [note("p-2")] })]);
      expect(got.some((x) => x.ok)).toBe(true);
      const m = await matched(r, "review-point");
      expect(m.asked).toEqual(m.points);
    });

  it("return: two returns at once leave one talk for each point",
    async () => {
      const r = await rigB();
      expect((await review(r, 1, { points: [] })).ok).toBe(true);
      const got = await Promise.all([
        decide(r, 1, "return", { items: ["Say the budget."] }),
        decide(r, 1, "return", { items: ["Say the audience."] })]);
      expect(got.filter((x) => x.ok)).toHaveLength(1);
      const m = await matched(r, "return");
      expect(m.asked).toEqual(m.points);
    });

  it("approval: two passes at once leave one talk for each override",
    async () => {
      const r = await rigB();
      expect((await review(r, 1, { points: [note("p-2")] })).ok).toBe(true);
      const items = [{ item: "Carry the note.", point: "p-2" }];
      const got = await Promise.all([
        decide(r, 1, "pass", { items }, SIGNER),
        decide(r, 1, "pass", { items }, SIGNER)]);
      expect(got.filter((x) => x.ok)).toHaveLength(1);
      const all = [...await talks(r, "review-point"),
        ...await talks(r, "override")];
      expect(all).toHaveLength(1);
    });
});
