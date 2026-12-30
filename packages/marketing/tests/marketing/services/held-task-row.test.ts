// A returned document whose maker hands nothing in holds its task, and
// the account manager has one row for it, not only the operator.
import { describe, expect, it } from "vitest";
import type { MarketingTask } from "@payroll/contract";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { changed } from "../change-parts";
import { CLIENT, m2aRig, scriptOf, walkAll } from "./m2a-kit";

const ART = "access-checklist";
const BG = "brand-guidelines";

/** A signer sends v1 back; then its maker hands nothing in. A reviewer's
 * point first, where `point`. */
async function run(art: string, point: boolean) {
  let sent = false;
  let asked = !point;
  const script = (t: MarketingTask) => {
    if (t.artifact !== art) return scriptOf(t);
    if (t.step === "submit") return { calls: [] };
    if (t.step === "review" && !asked) {
      asked = true;
      return { calls: [{ tool: "review_record" as const, input: {
        client: CLIENT, ref: { artifact: art, version: 1 },
        points: [{ id: "bg-1", text: "Name the login owner",
          rule: "the brand guidelines name who logs in",
          kind: "blocking", ground: "fact" }] } }] };
    }
    if (t.step === "sign-off" && !sent) {
      sent = true;
      return { calls: [{ tool: "signoff_decide" as const, input: {
        client: CLIENT, ref: { artifact: art, version: 1 },
        kind: "sign-off", decision: "return", openItems: changed([
          { item: "Say who logs in", owner: "client-onboarding" }]) } }] };
    }
    return scriptOf(t);
  };
  const r = await m2aRig({ script });
  await walkAll(r);
  await walkAll(r, {}, false);
  return { r, rows: async () => {
    const l = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("held "));
    return l.ok ? l.records.map((x) => x.record) : [];
  }, made: async () => {
    const t = await r.ports.store.list(CLIENT, "task",
      (x) => x.artifact === art && x.step === "submit");
    const ids = new Set(t.ok ? t.records.map((x) => x.record.id) : []);
    const runs = await r.ports.store.list(CLIENT, "agent-run",
      (x) => ids.has(x.task));
    return [ids.size, runs.ok ? runs.records.length : 0];
  } };
}

describe("a held returned document tells the account manager", () => {
  it.each([["a signer's return", ART, false],
    ["a reviewer's change, then the return", BG, true]] as const)(
    "%s: one row", async (_, art, point) => {
      const x = await run(art, point);
      const rows = await x.rows();
      expect(rows).toHaveLength(1);
      expect(rows[0]!.owner).toBe("account-manager");
      expect(rows[0]!.figures).toContain(art);
      // our own return: nothing of the client's to give back
      const [tasks, runs] = await x.made();
      const answer = (more: { goOn?: true; settled?: true }) =>
        marketingAnswerAlarm(x.r.ports.store, CLIENT, "talk-held",
          rows[0]!.subject, "2026-12-07T09:00:00.000Z",
          "account-manager", { kind: "action", words: "Looked at it.",
            ...more });
      const no = await answer({ settled: true });
      expect(no.ok ? "" : no.why).toContain("goOn");
      // goOn: the same task, one run more, and the row rises again
      expect(await answer({ goOn: true })).toEqual({ ok: true });
      await walkAll(x.r, {}, false);
      await walkAll(x.r, {}, false);
      expect(await x.made()).toEqual([tasks, runs! + 1]);
      const [again, ...more] = await x.rows();
      expect(more).toEqual([]);
      expect(again!.closedAt).toBeUndefined();
      expect(again!.answer).toBeUndefined();
    }, 120_000);
});
