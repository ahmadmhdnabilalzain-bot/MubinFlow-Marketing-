import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";

type R = Awaited<ReturnType<typeof rig>>;
async function approved(r: R, changes: object[], by = "Client owner") {
  const p: any = await r.wp.proposeChanges(CLIENT, { changes });
  expect(p.ok).toBe(true);
  const a: any = await r.wp.approveSet(CLIENT, { set: p.set, by });
  expect(a.ok).toBe(true);
  return a.set;
}
const T = (to: string, id = 1) => ({ kind: "title", type: "page", id, to });

describe("applying", () => {
  it("refuses a set the client has not approved", async () => {
    const r = await rig();
    const p: any = await r.wp.proposeChanges(CLIENT, {
      changes: [T("New")] });
    r.fake.log.length = 0;
    expect(await r.wp.applyChanges(CLIENT, { set: p.set })).toMatchObject({
      ok: false, code: "not-approved" });
    expect(r.fake.log).toHaveLength(0);
  });
  it("voids the yes when a change is edited after it", async () => {
    const r = await rig();
    const set = await approved(r, [T("New")]);
    set.changes[0].after = "Something else";
    expect(await r.wp.applyChanges(CLIENT, { set })).toMatchObject({
      code: "not-approved" });
    const other = await approved(r, [T("New")]);
    expect(await r.wp.applyChanges("another", { set: other }))
      .toMatchObject({ code: "not-approved" });
    expect(r.fake.db.get("page:1")!.title.raw).toBe("About us");
  });
  it("writes one at a time and re-reads each", async () => {
    const r = await rig();
    const set = await approved(r, [T("New"), T("Contact us", 2),
      { kind: "alt-text", id: 5, to: "A loaf" }]);
    r.fake.log.length = 0;
    const a: any = await r.wp.applyChanges(CLIENT, { set });
    expect(a).toMatchObject({ ok: true, done: true });
    expect(a.steps.map((s: any) => s.status)).toEqual(
      ["applied", "applied", "applied"]);
    expect(r.fake.log.map((l) => l.method)).toEqual(["GET", "POST", "GET",
      "GET", "POST", "GET", "GET", "POST", "GET"]);
    expect(r.fake.db.get("page:1")!.title.raw).toBe("New");
    expect(r.fake.db.get("media:5")!.alt_text).toBe("A loaf");
  });
  it("writes only the field it names", async () => {
    const r = await rig();
    const set = await approved(r, [{ kind: "meta-description",
      type: "page", id: 1, to: "Fresh bread" }]);
    r.fake.log.length = 0;
    await r.wp.applyChanges(CLIENT, { set });
    const w = r.fake.log.find((l) => l.method === "POST")!;
    expect(w.body).toEqual({ meta: {
      _yoast_wpseo_metadesc: "Fresh bread" } });
  });
  it("stops at a page that changed since, and skips the rest", async () => {
    const r = await rig();
    const set = await approved(r, [T("A"), T("B", 2), T("C")]);
    r.fake.db.get("page:2")!.title.raw = "Edited by someone";
    const a: any = await r.wp.applyChanges(CLIENT, { set });
    expect(a.done).toBe(false);
    expect(a.steps.map((s: any) => s.status)).toEqual(
      ["applied", "refused", "skipped"]);
    expect(a.steps[1].code).toBe("changed-since");
    expect(r.fake.db.get("page:2")!.title.raw).toBe("Edited by someone");
  });
  it("does not trust a write the site did not keep", async () => {
    const r = await rig();
    const set = await approved(r, [T("New")]);
    r.fake.dropWrites = true;
    const a: any = await r.wp.applyChanges(CLIENT, { set });
    expect(a.done).toBe(false);
    expect(a.steps[0]).toMatchObject({ status: "refused",
      code: "platform-error" });
  });
  it("keeps the old value before it writes", async () => {
    const r = await rig();
    const set = await approved(r, [T("New")]);
    await r.wp.applyChanges(CLIENT, { set });
    const [e]: any = await r.journal.list(CLIENT, set.id);
    expect(e).toMatchObject({ before: "About us", after: "New",
      status: "applied", at: "2026-12-11T08:00:00.000Z" });
  });
});
