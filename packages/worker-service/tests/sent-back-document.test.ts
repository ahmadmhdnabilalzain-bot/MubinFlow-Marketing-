// A single document the client sends back is held to the same rule as a
// post's part: three runs, then held with one row.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { CLIENT, month, type Makers } from "./sent-back-rig";

describe("a returned document whose maker hands nothing in", () => {
  it.each(["move the offer to the second week", "خلوا العرض ثاني أسبوع"])(
    "three runs, one row, then back to the client: %s", async (words) => {
      // the guidelines: the one document of the month's own that the
      // client still approves (the plan's papers stay with their manager)
      const DOC = "brand-guidelines";
      const makers: Makers = { does: "silent", of: DOC, keep: DOC };
      const m = await month(makers);
      const docs = async () => {
        const l = await m.store.list(CLIENT, "document",
          (d) => d.envelope.artifact === DOC);
        return l.ok ? l.records.map((r) => r.record) : [];
      };
      const cal = (await docs())[0]!;
      const was = cal.envelope.status;
      expect(await m.changes.ask({ client: CLIENT, id: randomUUID(),
        session: m.session, revision: "minor", wordsData: words,
        about: { type: "document", artifact: DOC,
          version: cal.envelope.version,
          ...cal.period ? { period: cal.period } : {} } }))
        .toMatchObject({ ok: true });
      for (let i = 0; i < 4; i += 1) { m.clock.hours(24); await m.ticks(); }
      const runs = async () => {
        const t = await m.store.list(CLIENT, "task", (x) =>
          x.artifact === DOC && x.step === "submit");
        const ids = new Set(t.ok ? t.records.map((x) => x.record.id) : []);
        const r = await m.store.list(CLIENT, "agent-run",
          (x) => ids.has(x.task));
        return r.ok ? r.records.length : 0;
      };
      expect(await runs()).toBe(3);
      const rows = async () => {
        const l = await m.store.list(CLIENT, "alarm",
          (a) => a.subject.startsWith("maker "));
        return l.ok ? l.records.map((r) => r.record) : [];
      };
      expect(await rows()).toHaveLength(1);
      expect((await rows())[0]!.words).toBe(words);
      expect(await marketingAnswerAlarm(m.store, CLIENT, "talk-held",
        (await rows())[0]!.subject, m.clock.at(), "account-manager",
        { kind: "action", words: "Leave it.", settled: true }))
        .toEqual({ ok: true });
      expect((await docs()).find((d) => d.envelope.version
        === cal.envelope.version)!.envelope.status).toBe(was);
    }, 300_000);
});
