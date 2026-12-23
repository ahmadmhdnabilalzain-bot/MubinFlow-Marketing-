// A set that changes one field twice, two runs at once, links that
// leave the site, and a site refusal kept under its own code.
import { describe, expect, it } from "vitest";
import { fetchHttp, type Http } from "../src";
import { CLIENT, rig } from "./kit";

type R = Awaited<ReturnType<typeof rig>>;
const propose = (r: R, changes: object[]): Promise<any> =>
  r.wp.proposeChanges(CLIENT, { changes } as never);
const apply = async (r: R, set: unknown): Promise<any> => {
  const a: any = await r.wp.approveSet(CLIENT, { set, by: "owner" } as never);
  return r.wp.applyChanges(CLIENT, { set: a.set } as never);
};
const page = { type: "page", id: 1 };
const title = (to: string) => ({ kind: "title", to, ...page });
const move = { kind: "redirect", from: "/old", to: "/new" };

describe("a change set", () => {
  it("applies two changes to one field, in order", async () => {
    const r = await rig();
    const p = await propose(r, [title("First"), title("Second")]);
    expect(p.set.changes[1].before).toBe("First");
    expect((await apply(r, p.set)).done).toBe(true);
    expect(r.fake.db.get("page:1")!.title.raw).toBe("Second");
  });
  it("sets one redirect when applied twice at once", async () => {
    const r = await rig();
    const p = await propose(r, [move]);
    const both = await Promise.all([apply(r, p.set), apply(r, p.set)]);
    expect(both.map((x) => x.done)).toEqual([true, true]);
    expect(r.fake.redirects).toHaveLength(1);
  });
  it("redirects a path once", async () => {
    const r = await rig();
    expect(await propose(r, [move, { ...move, to: "/other" }]))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it.each(["/\\elsewhere.example/x", "//elsewhere.example/x"])(
    "keeps an internal link on the site: %s", async (url) => {
      const r = await rig();
      expect(await propose(r, [{ kind: "internal-link", url,
        anchor: "our shop", ...page }]))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
});

describe("a site that refuses", () => {
  const busy = () => {
    const gate = { on: false };
    const http: Http = async (q) => gate.on ? { status: 429, headers: {},
      body: new TextEncoder().encode("{}") } : fetchHttp(q);
    return { gate, http };
  };
  it("is not taken to lack the redirect plugin", async () => {
    const b = busy();
    const r = await rig({ opts: { http: b.http } });
    const p = await propose(r, [move]);
    b.gate.on = true;
    expect((await apply(r, p.set)).steps[0].code).toBe("rate-limited");
  });
  it("keeps its code while a set is proposed", async () => {
    const b = busy();
    b.gate.on = true;
    for (const q of [title("New"), move]) {
      const r = await rig({ opts: { http: b.http } });
      expect(await propose(r, [q])).toMatchObject({ ok: false,
        code: "rate-limited" });
    }
  });
});
