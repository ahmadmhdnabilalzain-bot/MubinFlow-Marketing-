import { describe, expect, it } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingTriggers,
} from "../../../src/marketing/services/orchestrator-steps";
import { fx, uid } from "../kit";
import {
  CLIENT, PERIOD, askAsClient, getDoc, m2aRig, runFor, said, submission,
} from "./m2a-kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

async function view(r: Awaited<ReturnType<typeof m2aRig>>) {
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  return v.view;
}

describe("C9: a document is stored with its period, key and major", () => {
  it("lets two pieces of one artifact each be version 1", async () => {
    const r = await m2aRig();
    for (const key of ["k1", "k2"]) {
      const { host } = await runFor(r, "creative-director", "start",
        "creative-brief", 1, { key });
      const a = ASK(await host.call("artifact_submit",
        submission("creative-brief", 1, "draft")));
      expect(a.message).toBeUndefined();
    }
    const l = await r.ports.store.list(CLIENT, "document",
      (d) => d.envelope.artifact === "creative-brief");
    expect(l.ok && l.records.map((x) => [x.record.period, x.record.key]))
      .toEqual([[PERIOD, "k1"], [PERIOD, "k2"]]);
    const dup = await runFor(r, "creative-director", "start",
      "creative-brief", 1, { key: "k1" });
    expect(said(ASK(await dup.host.call("artifact_submit",
      submission("creative-brief", 1, "draft"))))).toMatch(/version-taken/);
  });
  it("stores major with the first strategy, and the view reads it",
    async () => {
      const r = await m2aRig();
      const { host } = await runFor(r, "marketing-strategist", "start",
        "marketing-strategy");
      await host.call("artifact_submit",
        submission("marketing-strategy", 1, "for-review"));
      const d = await getDoc(r, "marketing-strategy", 1);
      expect(d.ok && d.record.major).toBe(true);
      expect((await view(r)).major).toBe(true);
      const brief = await getDoc(r, "client-brief", 1);
      expect(brief.ok && brief.record.major).toBeUndefined();
    });
  it("keeps a once document with no period", async () => {
    const r = await m2aRig();
    const d = await getDoc(r, "client-brief", 1);
    expect(d.ok && d.record.period).toBeUndefined();
  });
});

describe("C9: a release request carries its payload", () => {
  const reply = (id: string) => ({ type: "reply" as const,
    conversation: id, words: "We open at 8.", replyClass: "opening-hours" });
  async function withConversation() {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "conversation",
      fx("conversation", CLIENT, { id: uid(70) }));
    const st = await r.ports.store.get(CLIENT, "settings", CLIENT);
    if (!st.ok) throw new Error(st.message);
    await r.ports.store.replace(CLIENT, "settings", { ...st.record,
      replies: "agents" }, st.version);
    const run = await runFor(r, "social-media-manager", "start",
      "community-rules");
    return { r, host: run.host };
  }
  const ask = (host: { call: (n: never, i: unknown) => Promise<unknown> },
    payload: unknown) => host.call("release_request" as never, {
    client: CLIENT, action: "send-reply-in-listed-classes",
    summary: "Reply", payload });
  it("stores the body in the payload collection with its hash",
    async () => {
      const { r, host } = await withConversation();
      const a = ASK(await ask(host, reply(uid(70))));
      expect(a.message).toBeUndefined();
      const act = await r.ports.store.get(CLIENT, "action", a.output.action);
      if (!act.ok) throw new Error(act.message);
      const body = reply(uid(70));
      expect(act.record.payload.hash).toBe(marketingPayloadHash("reply",
        body));
      const kept = await r.ports.store.get(CLIENT, "payload",
        act.record.payload.ref);
      expect(kept.ok && kept.record.body).toEqual(body);
      expect(act.record.allowedBy).toEqual({ by: "awaiting",
        person: "client" });
      expect(act.record.state).toBe("held");
    });
  it("refuses a type the class may not carry, and a record that is not "
    + "stored", async () => {
    const { r, host } = await withConversation();
    const wrong = ASK(await ask(host, { type: "remove-post",
      post: uid(9), platformPostIdData: "p1" }));
    expect(wrong.ok).toBe(false);
    const none = ASK(await ask(host, reply(uid(71))));
    expect(said(none)).toMatch(/no-payload/);
    const l = await r.ports.store.list(CLIENT, "payload");
    expect(l.ok && l.records.length).toBe(0);
  });
});

describe("C9: requests come from the collection", () => {
  it("derives one work request for each request of the period",
    async () => {
      const r = await m2aRig();
      await askAsClient(r, uid(80));
      await r.ports.store.create(CLIENT, "client-request", { id: uid(81),
        client: CLIENT, by: { userId: "u-owner-1", name: "Sam Owner",
          role: "client-owner" }, wordsData: "Last year's wish",
        at: "2025-01-01T09:00:00.000Z" });
      const t = await marketingTriggers(r.ports.store, await view(r));
      const got = t as { artifact: string; key: string }[];
      expect(got.map((x) => [x.artifact, x.key]))
        .toEqual([["work-request", uid(80)]]);
    });
});

describe("C9: the verdict gives paid advertising", () => {
  it("bars paid documents for a prohibited sector", async () => {
    const r = await m2aRig();
    const p = await r.ports.store.get(CLIENT, "profile", CLIENT);
    if (!p.ok) throw new Error(p.message);
    expect((await view(r)).paidAdvertising).toBe("allowed");
    await r.ports.store.replace(CLIENT, "profile", { ...p.record,
      regulated: { ...p.record.regulated, verdict: "prohibited",
        value: true } }, p.version);
    const v = await view(r);
    expect([v.paidAdvertising, v.regulated]).toEqual(["prohibited", true]);
    expect(v.scope).not.toContain("paid");
  });
});
