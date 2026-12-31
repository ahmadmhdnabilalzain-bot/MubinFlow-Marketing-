// Running an approved set again, and rolling back a redirect someone
// has since changed.
import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";

type R = Awaited<ReturnType<typeof rig>>;
const T = (to: string, id = 1) => ({ kind: "title", type: "page", id, to });
async function approved(r: R, changes: object[]) {
  const p: any = await r.wp.proposeChanges(CLIENT, { changes });
  const a: any = await r.wp.approveSet(CLIENT, { set: p.set, by: "Owner" });
  return a.set;
}
const writes = (r: R) => r.fake.log.filter((q) => q.method === "POST");

describe("applying a set a second time", () => {
  it("finishes what a first run left, writing nothing twice", async () => {
    const r = await rig();
    const set = await approved(r, [T("A"), T("B", 2),
      { kind: "redirect", from: "/old", to: "/new", code: 301 }]);
    const two = r.fake.db.get("page:2")!;
    r.fake.db.delete("page:2");
    const first: any = await r.wp.applyChanges(CLIENT, { set });
    expect(first.done).toBe(false);
    r.fake.db.set("page:2", two);
    const second: any = await r.wp.applyChanges(CLIENT, { set });
    expect(second).toMatchObject({ ok: true, done: true });
    const third: any = await r.wp.applyChanges(CLIENT, { set });
    expect(third.done).toBe(true);
    expect(writes(r)).toHaveLength(3);
    expect(r.fake.redirects).toHaveLength(1);
  });
});

describe("rolling back a redirect", () => {
  it("leaves one that now points elsewhere", async () => {
    const r = await rig();
    const set = await approved(r,
      [{ kind: "redirect", from: "/old", to: "/new", code: 301 }]);
    await r.wp.applyChanges(CLIENT, { set });
    r.fake.redirects[0]!.action_data = { url: "/newer" };
    const b: any = await r.wp.rollbackChanges(CLIENT, { setId: set.id });
    expect(b.steps[0]).toMatchObject({ status: "refused",
      code: "changed-since" });
    expect(r.fake.redirects).toHaveLength(1);
  });
});
