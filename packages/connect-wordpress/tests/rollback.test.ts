import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";

type R = Awaited<ReturnType<typeof rig>>;
async function done(r: R, changes: object[]) {
  const p: any = await r.wp.proposeChanges(CLIENT, { changes });
  const a: any = await r.wp.approveSet(CLIENT, { set: p.set, by: "Owner" });
  const x: any = await r.wp.applyChanges(CLIENT, { set: a.set });
  expect(x.done).toBe(true);
  return a.set;
}
const T = (to: string, id = 1) => ({ kind: "title", type: "page", id, to });

describe("rolling back", () => {
  it("puts every old value back, newest first", async () => {
    const r = await rig();
    const set = await done(r, [T("A"), T("B", 2),
      { kind: "heading", type: "page", id: 1, level: 2,
        from: "Our story", to: "How we bake" }]);
    const b: any = await r.wp.rollbackChanges(CLIENT, { setId: set.id });
    expect(b).toMatchObject({ ok: true, done: true });
    expect(b.steps.map((s: any) => s.id)).toEqual(["c3", "c2", "c1"]);
    expect(r.fake.db.get("page:1")!.title.raw).toBe("About us");
    expect(r.fake.db.get("page:1")!.content.raw).toContain("Our story");
    expect(r.fake.db.get("page:2")!.title.raw).toBe("Contact");
    const rows = await r.journal.list(CLIENT, set.id);
    expect(rows.every((e) => e.status === "reverted")).toBe(true);
  });
  it("rolls back one change when asked", async () => {
    const r = await rig();
    const set = await done(r, [T("A"), T("B", 2)]);
    await r.wp.rollbackChanges(CLIENT, { setId: set.id,
      changeIds: ["c2"] });
    expect(r.fake.db.get("page:2")!.title.raw).toBe("Contact");
    expect(r.fake.db.get("page:1")!.title.raw).toBe("A");
  });
  it("leaves newer work alone and stops", async () => {
    const r = await rig();
    const set = await done(r, [T("A"), T("B", 2)]);
    r.fake.db.get("page:2")!.title.raw = "Newer";
    const b: any = await r.wp.rollbackChanges(CLIENT, { setId: set.id });
    expect(b.done).toBe(false);
    expect(b.steps.map((s: any) => s.status)).toEqual(
      ["refused", "skipped"]);
    expect(b.steps[0].code).toBe("changed-since");
    expect(r.fake.db.get("page:2")!.title.raw).toBe("Newer");
    expect(r.fake.db.get("page:1")!.title.raw).toBe("A");
  });
  it("sets a redirect and removes it again", async () => {
    const r = await rig();
    const set = await done(r, [{ kind: "redirect", from: "/old",
      to: "/new", code: 302 }]);
    expect(r.fake.redirects).toMatchObject([{ url: "/old",
      action_code: 302, action_data: { url: "/new" } }]);
    const [e]: any = await r.journal.list(CLIENT, set.id);
    expect(e.extra.redirectId).toBe(100);
    await r.wp.rollbackChanges(CLIENT, { setId: set.id });
    expect(r.fake.redirects).toHaveLength(0);
  });
  it("refuses a bad set id, and an unknown one does nothing", async () => {
    const r = await rig();
    expect(await r.wp.rollbackChanges(CLIENT, { setId: "x" }))
      .toMatchObject({ code: "invalid-input" });
    const b: any = await r.wp.rollbackChanges(CLIENT, {
      setId: "00000000-0000-0000-0000-000000000000" });
    expect(b).toMatchObject({ ok: true, steps: [], done: true });
  });
});
