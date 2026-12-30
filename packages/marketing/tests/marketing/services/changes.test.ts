import { describe, expect, it } from "vitest";
import { marketingChanges } from "../../../src/marketing";
import { fx, uid } from "../kit";
import { document, peopleRig, setSwitch, storePost } from "./people-kit";
import { createCited } from "./inputs-kit";

const rigged = async () => {
  const r = await peopleRig();
  await setSwitch(r, { planApproved: false });
  const post = fx("post", r.client, { id: uid(901), state: "ready" });
  const w: any = await r.host.ports.store.create(r.client, "post", post);
  if (!w.ok) throw new Error(w.message);
  const act = await storePost(r, 1);
  return { ...r, act, changes: marketingChanges(r.ports as any) };
};
type R = Awaited<ReturnType<typeof rigged>>;
const piece = (r: R, session: string, more: object = {}) =>
  r.changes.ask({ session, client: r.client, id: uid(500),
    about: { type: "piece", action: r.act.id },
    wordsData: "The photo is too dark.", ...more });
const get = async (r: R, c: string, k: string) =>
  ((await r.host.ports.store.get(r.client, c as any, k)) as any).record;

describe("saying no to a piece", () => {
  it("sends it back to its maker and out of the client's queue",
    async () => {
      const r = await rigged();
      const before: any = await r.queue.list({ session: r.owner,
        client: r.client });
      expect(before.entries.map((e: any) => e.id)).toContain(r.act.id);
      expect(await piece(r, r.owner)).toMatchObject({ ok: true });
      expect((await get(r, "post", uid(901))).state)
        .toBe("changes-requested");
      expect((await get(r, "action", r.act.id)).state).toBe("cancelled");
      expect(await get(r, "client-change", uid(500))).toMatchObject({
        wordsData: "The photo is too dark.",
        about: { type: "piece", post: uid(901) } });
      const after: any = await r.queue.list({ session: r.owner,
        client: r.client });
      expect(after.entries.map((e: any) => e.id))
        .not.toContain(r.act.id);
      const trail: any = await r.host.ports.audit.list(r.client);
      expect(trail.entries.filter((e: any) => e.kind === "release"
        && e.refersTo.includes(r.act.id))).toHaveLength(1);
    });
  it("is the client owner's alone, and only for its own client",
    async () => {
      const r = await rigged();
      for (const s of [r.member, r.operator]) {
        expect(await piece(r, s)).toMatchObject({ ok: false,
          code: "wrong-role" });
      }
      expect(await piece(r, r.other)).toMatchObject({ ok: false,
        code: "not-this-client" });
      expect((await get(r, "post", uid(901))).state).toBe("ready");
    });
  it("refuses a second no, a missing action and a card number",
    async () => {
      const r = await rigged();
      await piece(r, r.owner);
      expect(await piece(r, r.owner, { id: uid(501) })).toMatchObject({
        ok: false, code: "not-asked" });
      expect(await piece(r, r.owner, { id: uid(502),
        about: { type: "piece", action: uid(777) } })).toMatchObject({
        ok: false, code: "not-found" });
      expect(await piece(r, r.owner, { id: uid(503),
        wordsData: "4111 1111 1111 1111" })).toMatchObject({ ok: false,
        code: "card-number-refused" });
    });
});

describe("saying no to a document", () => {
  const ask = (r: R, session: string, artifact: string) =>
    r.changes.ask({ session, client: r.client, id: uid(510),
      about: { type: "document", artifact, version: 1,
        period: "2026-12-01-31d" }, wordsData: "Say it more simply." });
  it("sends it back through the status machine", async () => {
    const r = await rigged();
    const d = document("client-brief", r.client);
    await createCited(r.host.ports.store, r.client, d as never);
    expect(await ask(r, r.owner, "client-brief"))
      .toMatchObject({ ok: true });
    const l: any = await r.host.ports.store.list(r.client, "document",
      (x: any) => x.envelope.artifact === "client-brief");
    expect(l.records[0].record.envelope.status).toBe("changes-requested");
    expect(l.records[0].record.envelope.signOff).toBeUndefined();
    // the same ask again is its own success; a new ask is refused
    expect(await ask(r, r.owner, "client-brief"))
      .toMatchObject({ ok: true });
    expect(await r.changes.ask({ session: r.owner, client: r.client,
      id: uid(511), about: { type: "document",
        artifact: "client-brief", version: 1,
        period: "2026-12-01-31d" }, wordsData: "Say it again." }))
      .toMatchObject({ ok: false, code: "rule-refused" });
  });
  it("is refused to a member and for a document not held", async () => {
    const r = await rigged();
    const d = document("client-brief", r.client);
    await createCited(r.host.ports.store, r.client, d as never);
    expect(await ask(r, r.member, "client-brief")).toMatchObject({
      ok: false, code: "wrong-role" });
    expect(await ask(r, r.owner, "content-calendar")).toMatchObject({
      ok: false, code: "not-found" });
  });
});

describe("ninety thousand characters of what is wrong", () => {
  it("are kept whole on the change", async () => {
    const r = await rigged();
    const long = "we bake sourdough. ".repeat(4_800).trim();
    const said = await piece(r, r.owner, { wordsData: long });
    expect(said.ok, JSON.stringify(said).slice(0, 400)).toBe(true);
    expect((await get(r, "client-change", uid(500))).wordsData).toBe(long);
  });
});
