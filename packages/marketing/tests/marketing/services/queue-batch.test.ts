import { describe, expect, it } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { marketingQueue } from "../../../src/marketing";
import { storePost, peopleRig, setSwitch, storePlanDocs, document }
  from "./people-kit";

const pair = (a: any) => ({ action: a.id, hash: a.payload.hash });

async function three(r: any) {
  const posts = [];
  for (const n of [1, 2, 3]) posts.push(await storePost(r, n));
  const open: any = await r.queue.openBatch({ session: r.owner,
    client: r.client, from: "2026-12-06", to: "2026-12-08" });
  return { posts, batch: open.batch };
}

describe("batches", () => {
  it("opens one batch of the posts due in the window", async () => {
    const r = await peopleRig();
    const { posts, batch } = await three(r);
    expect(batch.items.slice().sort()).toEqual(posts.map((p) => p.id).sort());
    expect(batch.state).toBe("open");
  });
  it("releases each action against its own hash, all together",
    async () => {
      const r = await peopleRig();
      const { posts, batch } = await three(r);
      const out: any = await r.queue.releaseBatch({ session: r.owner,
        client: r.client, batch: batch.id, shown: posts.map(pair) });
      expect(out.ok && out.releases).toHaveLength(3);
      const l: any = await r.host.ports.store.list(r.client, "release");
      expect(l.records.map((x: any) => x.record.actions[0].payloadHash)
        .sort()).toEqual(posts.map((p) => p.payload.hash).sort());
      expect(l.records.every((x: any) => x.record.screen === "batch"))
        .toBe(true);
      const b: any = await r.host.ports.store.get(r.client, "batch",
        batch.id);
      expect(b.record.state).toBe("released");
      expect(((await r.queue.list({ session: r.owner })) as any).entries)
        .toEqual([]);
    });
  it("refuses the whole batch when one action changed", async () => {
    const r = await peopleRig();
    const { posts, batch } = await three(r);
    const g: any = await r.host.ports.store.get(r.client, "action",
      posts[1]!.id);
    await r.host.ports.store.replace(r.client, "action", { ...posts[1],
      payload: { ...posts[1]!.payload,
        hash: marketingPayloadHash("post", 99) } }, g.version);
    const out = await r.queue.releaseBatch({ session: r.owner,
      client: r.client, batch: batch.id, shown: posts.map(pair) });
    expect(out).toMatchObject({ ok: false, code: "batch-changed" });
    expect(((await r.host.ports.store.list(r.client, "release")) as any)
      .records).toHaveLength(0);
  });
  it("refuses a batch that is not what was shown", async () => {
    const r = await peopleRig();
    const { posts, batch } = await three(r);
    const out = await r.queue.releaseBatch({ session: r.owner,
      client: r.client, batch: batch.id, shown: posts.slice(0, 2).map(pair) });
    expect(out).toMatchObject({ ok: false, code: "batch-changed" });
  });
  it("refuses a batch above the operator's batch size", async () => {
    const r = await peopleRig({ batchMax: 2 });
    for (let n = 1; n <= 3; n++) await storePost(r, n);
    const out = await r.queue.openBatch({ session: r.owner,
      client: r.client, from: "2026-12-06", to: "2026-12-08" });
    expect(out).toMatchObject({ ok: false, code: "batch-too-big" });
  });
  it("is the client owner's: a member and the operator are refused",
    async () => {
      const r = await peopleRig();
      const { posts, batch } = await three(r);
      for (const session of [r.member, r.operator]) {
        const out: any = await r.queue.releaseBatch({ session,
          client: r.client, batch: batch.id, shown: posts.map(pair) });
        expect(out).toMatchObject({ ok: false, code: "wrong-role" });
      }
    });
  it("releases at level 2 too, where no record covers the post",
    async () => {
      const r = await peopleRig();
      const { posts, batch } = await three(r);
      await setSwitch(r, { review: "off" });
      const out: any = await r.queue.releaseBatch({ session: r.owner,
        client: r.client, batch: batch.id, shown: posts.map(pair) });
      expect(out.ok).toBe(true);
    });
  it("twenty at once make three releases, not sixty", async () => {
    const r = await peopleRig();
    const { posts, batch } = await three(r);
    const second = marketingQueue(r.ports as any, r.settings);
    const outs: any[] = await Promise.all(Array.from({ length: 20 },
      (_, i) => (i % 2 ? second : r.queue).releaseBatch({ session: r.owner,
        client: r.client, batch: batch.id, shown: posts.map(pair) })));
    expect(outs.every((o) => o.ok)).toBe(true);
    expect(((await r.host.ports.store.list(r.client, "release")) as any)
      .records).toHaveLength(3);
  });
});

describe("a document of the client", () => {
  it("is approved then released through the status machine", async () => {
    const r = await peopleRig();
    await storePlanDocs(r, ["budget-allocation"]);
    const a: any = await r.queue.approveDocument({ session: r.owner,
      client: r.client, artifact: "budget-allocation", version: 1 });
    expect(a).toMatchObject({ ok: true, status: "signed-off" });
    const b: any = await r.queue.releaseDocument({ session: r.owner,
      client: r.client, artifact: "budget-allocation", version: 1 });
    expect(b).toMatchObject({ ok: true, status: "released" });
    const g: any = await r.host.ports.store.get(r.client, "document",
      "budget-allocation/1");
    expect(g.record.envelope.release.by).toBe("Sam Owner");
  });
  it("is refused to a member and to the operator", async () => {
    const r = await peopleRig();
    await storePlanDocs(r, ["budget-allocation"]);
    for (const session of [r.member, r.operator]) {
      expect(await r.queue.approveDocument({ session, client: r.client,
        artifact: "budget-allocation", version: 1 }))
        .toMatchObject({ ok: false, code: "wrong-role" });
    }
  });
  it("is refused a second time and for a missing document", async () => {
    const r = await peopleRig();
    await storePlanDocs(r, ["budget-allocation"]);
    const i = { session: r.owner, client: r.client,
      artifact: "budget-allocation", version: 1 };
    await r.queue.approveDocument(i);
    expect(await r.queue.approveDocument(i))
      .toMatchObject({ ok: false, code: "rule-refused" });
    expect(await r.queue.approveDocument({ ...i, version: 7 }))
      .toMatchObject({ ok: false, code: "not-found" });
  });
  it("shows a waiting document in the queue until it is released",
    async () => {
      const r = await peopleRig();
      await storePlanDocs(r, ["budget-allocation"]);
      const q: any = await r.queue.list({ session: r.owner });
      expect(q.entries.map((e: any) => [e.kind, e.id, e.why.code]))
        .toEqual([["document", "budget-allocation/1", "client-approve"]]);
      const i = { session: r.owner, client: r.client,
        artifact: "budget-allocation", version: 1 };
      await r.queue.approveDocument(i);
      await r.queue.releaseDocument(i);
      expect(((await r.queue.list({ session: r.owner })) as any).entries)
        .toEqual([]);
    });
  it("keeps document envelopes honest: a fixture signs off", () => {
    expect(document("budget-allocation", "demo-bakery").envelope.status)
      .toBe("signed-off");
  });
});

describe("a client's request", () => {
  const ask = (r: any, session: string, more = {}) => r.queue.request(
    { session, client: r.client, id: "00000000-0000-4000-8000-0000000000a1",
      wordsData: "Please add a Ramadan offer", ...more });
  it("is stored by a client user, once", async () => {
    const r = await peopleRig();
    expect((await ask(r, r.member) as any).ok).toBe(true);
    expect(await ask(r, r.member)).toMatchObject({ ok: true,
      duplicate: true });
    const l: any = await r.host.ports.store.list(r.client, "client-request");
    expect(l.records).toHaveLength(1);
    expect(l.records[0].record).toMatchObject({
      wordsData: "Please add a Ramadan offer", by: { userId: "u-member-1" } });
  });
  it("is refused to the operator, to a card number and to a taken id",
    async () => {
      const r = await peopleRig();
      expect(await ask(r, r.operator))
        .toMatchObject({ ok: false, code: "wrong-role" });
      expect(await ask(r, r.owner, { wordsData: "pay 4242 4242 4242 4242" }))
        .toMatchObject({ ok: false, code: "card-number-refused" });
      await ask(r, r.member);
      expect(await ask(r, r.owner))
        .toMatchObject({ ok: false, code: "bad-input" });
    });
});
