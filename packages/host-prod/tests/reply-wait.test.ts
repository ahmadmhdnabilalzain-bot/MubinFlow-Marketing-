// From the moment no agent is asked about a held reply again, its row is on
// the team's queue, says it waits for a person, and the team is told once.
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { replyWaitStep } from "../src/reply-wait-step";
import { tellTeam } from "../src/team-notice";
import { listQueue } from "../src/team-queue";
import { CLIENT, freshDb, hand, host } from "./kit";

describe("a held reply past its deadline", () => {
  it("is on the team's queue, told once, until answered", async () => {
    const now = hand(), h = await host(await freshDb(), { now });
    const records = pgRecords(h.db, h.time.iso);
    const due = new Date(Date.parse(h.time.iso()) + 3_600_000)
      .toISOString();
    const made = await h.ports.store.create(CLIENT, "alarm", {
      client: CLIENT, kind: "talk-held", subject: "talk t-1",
      raisedAt: h.time.iso(), answerBy: due, figures: "a held reply",
      clientWords: "x", owner: "account-manager",
      draft: { en: "Yes.", ar: "نعم.", print: "p1" } });
    if (!made.ok) throw new Error(made.message);
    const sent: unknown[] = [];
    const notify = { put: async (_c: string, n: unknown) => {
      sent.push(n); return { ok: true }; } } as never;
    const pass = async () => {
      await replyWaitStep(h).run();
      await tellTeam(records, notify, h.time.iso());
      return (await records.list<{ kind: string; status: string;
        reasons: string[] }>("senior-queue")).map((x) => x.value)
        .filter((m) => m.kind === "reply-waits");
    };
    expect(await pass()).toEqual([]);
    now.add(2 * 3_600_000);
    for (let n = 0; n < 3; n++) { await pass(); now.add(86_400_000); }
    const [m] = await pass();
    expect(m!.status).toBe("open");
    expect(m!.reasons[0]).toContain("waits for a person");
    expect(sent).toHaveLength(1);
    const queue = await listQueue(records);
    expect(JSON.stringify(queue)).toContain("reply-waits");
    const got = await h.ports.store.get(CLIENT, "alarm",
      "talk-held/talk t-1");
    if (!got.ok) throw new Error(got.message);
    await h.ports.store.replace(CLIENT, "alarm", { ...got.record,
      closedAt: h.time.iso() }, got.version);
    expect((await pass()).filter((x) => x.status === "open")).toEqual([]);
    expect(sent).toHaveLength(1);
  }, 60_000);

  it("takes a matter answered three times without success, told once",
    async () => {
      const now = hand(), h = await host(await freshDb(), { now });
      const records = pgRecords(h.db, h.time.iso);
      const at = h.time.iso();
      const tried = { figures: "x", raisedAt: at,
        answer: { by: "account-manager", at, kind: "action",
          words: "Go on." } };
      await h.ports.store.create(CLIENT, "alarm", { client: CLIENT,
        kind: "talk-held", subject: "run o1 picture/hero x", raisedAt: at,
        answerBy: at, figures: "the maker is silent", clientWords: "x",
        owner: "account-manager", history: [tried, tried, tried] } as never);
      const sent: unknown[] = [];
      const notify = { put: async (_c: string, n: unknown) => {
        sent.push(n); return { ok: true }; } } as never;
      for (let n = 0; n < 3; n++) {
        await replyWaitStep(h).run();
        await tellTeam(records, notify, h.time.iso());
        now.add(86_400_000);
      }
      const filed = (await records.list<{ kind: string }>("senior-queue"))
        .filter((x) => x.value.kind === "tried-three-times");
      expect(filed).toHaveLength(1);
      expect(sent).toHaveLength(1);
    }, 60_000);
});
