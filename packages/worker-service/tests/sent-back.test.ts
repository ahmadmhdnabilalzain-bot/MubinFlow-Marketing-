// "Ask for a change" through the real service: a maker is given the
// client's words, or the account manager has one row with them. The same
// request sent twice is one.
import { MARKETING_PAST_ALLOWANCE_LINE } from "@payroll/contract";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month, reached } from "./sent-back-rig";

const W1 = "please swap the photo for our morning loaves";
const W2 = "please move the Friday posts to Saturday";
const W3 = "please warm up the colours once more";

const ask2 = async (m: Awaited<ReturnType<typeof month>>, words: string,
  n: { action: string; post: string }) => marketingRequestRevision(
  { store: m.store, changes: m.changes }, { client: CLIENT,
    period: (await marketingPeriodAt(m.store, CLIENT, "2026-12-07"))!,
    piece: n.post, action: n.action, id: randomUUID(), session: m.session,
    words, chosen: "minor" });

describe("a change the client asks", () => {
  it("on a post, on the plan and past the allowance", async () => {
    const m = await month();
    const period = (await marketingPeriodAt(m.store, CLIENT,
      "2026-12-07"))!;
    const ask = (words: string, n: { action: string; post: string },
      id: string) => marketingRequestRevision({ store: m.store,
      changes: m.changes }, { client: CLIENT, period,
      piece: n.post, action: n.action, id, session: m.session, words,
      chosen: "minor" });

    const docs = await m.store.list(CLIENT, "document");
    // in the same ticks: a paper sent back is due, so its maker is asked;
    // without that, a silent count would only mean a sleeping rig
    let from = m.prompts.length;
    const one = await m.post(1);
    const first = await ask(W1, one, randomUUID());
    let sent = "";
    for (const { record } of docs.ok ? docs.records : []) {
      const e = record.envelope;
      if (e.status !== "signed-off") continue;
      const second = await m.changes.ask({ client: CLIENT,
        id: randomUUID(), session: m.session, about: { type: "document",
          artifact: e.artifact, version: e.version,
          ...(record.key ? { key: record.key } : {}),
        }, wordsData: W2 });
      if (second.ok) { sent = e.artifact; break; }
    }
    expect(sent).not.toBe("");
    expect(first).toMatchObject({ ok: true });
    await m.ticks();
    const doc = await reached(m, W2, from);
    expect(doc.makers).toBeGreaterThan(0);
    expect(await reached(m, W1, from)).toMatchObject({ rows: 1 });
    // the same request pressed again is the same request
    await ask(W1, one, randomUUID());
    await m.ticks();
    expect(await reached(m, W1, from)).toMatchObject({ rows: 1 });
    // answered through the real door; on a new version the same words
    // are a new request
    const open = await m.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("sent back "));
    expect(await marketingAnswerAlarm(m.store, CLIENT, "talk-held",
      open.ok ? open.records[0]!.record.subject : "", m.clock.at(),
      "account-manager", { kind: "action", words: "Called them." }))
      .toEqual({ ok: true });
    await ask(W1, await m.asksAgain(one.post), randomUUID());
    expect(await reached(m, W1, from)).toMatchObject({ rows: 2 });

    const again = await m.post(2);
    await ask("one small change first", again, randomUUID());
    await m.ticks();
    from = m.prompts.length;
    const last = await ask(W3, await m.asksAgain(again.post),
      randomUUID());
    expect(last).toMatchObject({ code: "request-routing" });
    await m.ticks();
    expect(await reached(m, W3, from)).toMatchObject({ rows: 1 });
    const l = await m.store.list(CLIENT, "alarm",
      (a) => a.figures.includes(W3));
    expect(l.ok && l.records[0]!.record.figures).toContain(
      `We told them: "${MARKETING_PAST_ALLOWANCE_LINE.en}"`);
    expect(l.ok && l.records[0]!.record.figures).not.toContain("new piece");
    await ask(W3, again, randomUUID());
    expect(await reached(m, W3, from)).toMatchObject({ rows: 1 });
  }, 300_000);

  it("files its row for words too long to quote", async () => {
    const m = await month();
    const long = `${"the bread photo is wrong again ".repeat(40)}end`;
    const one = await m.post(1);
    const first = await ask2(m, long, one);
    expect(first).toMatchObject({ ok: true });
    const l = await m.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("sent back "));
    const row = l.ok ? l.records[0]!.record : undefined;
    expect(row?.figures).toContain(
      "Their words are shown whole with this row.");
    expect(row?.words).toBe(long);
  }, 300_000);

  it("is given back as it was only by settled", async () => {
    const m = await month();
    const one = await m.post(1);
    expect(await ask2(m, "say oat milk", one)).toMatchObject({ ok: true });
    const row = async () => {
      const l = await m.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("sent back "));
      return (l.ok ? l.records : [])[0]!.record;
    };
    const answer = async (more: { settled?: true }, words = "It stands.") =>
      marketingAnswerAlarm(m.store, CLIENT, "talk-held",
        (await row()).subject, m.clock.at(), "account-manager",
        { kind: "action", words, ...more });
    // the client reads the reason: none, or a team's word, is refused
    for (const [bad, named] of [["  ", "reason"],
      ["Claude wrote it that way.", "Claude"]] as const) {
      const no = await answer({ settled: true }, bad);
      expect((no.ok ? "" : no.why).toLowerCase())
        .toContain(named.toLowerCase());
    }
    expect(await answer({})).toEqual({ ok: true });
    expect((await row()).closedAt).toBeUndefined();
    expect(await answer({ settled: true })).toEqual({ ok: true });
    expect((await row()).closedAt).toBeDefined();
    const kept = await m.store.list(CLIENT, "post-answer");
    expect(kept.ok && kept.records.map((r) => r.record.asItWas?.reason))
      .toEqual(["It stands."]);
    const post = await m.store.get(CLIENT, "post", one.post);
    expect(post.ok && post.record.state).toBe("ready");
    const asked = await m.store.list(CLIENT, "action", (a) =>
      a.payload.type === "post" && a.payload.ref === one.post
      && a.state === "held");
    expect(asked.ok && asked.records).toHaveLength(1);
  }, 300_000);
});
