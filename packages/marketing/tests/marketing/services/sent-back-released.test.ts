// A client sends back a post made from released work: that part, and only
// by this road, goes back to its maker. What stood is kept and stands
// again if the maker changes nothing; a post already out refuses, and a
// person has the client's words.
import { createCited } from "./inputs-kit";
import { describe, expect, it } from "vitest";
import { marketingChanges } from "../../../src/marketing";
import { marketingUnchanged }
  from "../../../src/marketing/services/changes-unchanged";
import { fx, uid } from "../kit";
import { marketingClosedByHand }
  from "../../../src/marketing/services/consent-row";
import { document, peopleRig, setSwitch, storePost } from "./people-kit";

const SIGNED = { status: "released",
  signOff: { by: "creative-director", date: "2026-12-05" },
  release: { by: "Owner", date: "2026-12-05", level: 0 },
  clientApproval: { name: "Owner", role: "client-owner",
    date: "2026-12-05", proof: "yes" } };
const WORDS = "Say seven, not eight.";

async function rig(post: string) {
  const r = await peopleRig();
  await setSwitch(r, { planApproved: false });
  await r.host.ports.store.create(r.client, "post", fx("post", r.client,
    { id: uid(901), state: post,
      ...(post === "public" || post === "removed"
        ? { platformPostId: "18001" } : {}),
      builtFrom: [{ artifact: "copy-deliverable", version: 2 }] }));
  const act = await storePost(r, 1,
    { item: { type: "calendar-slot", id: "rim-202612-002" },
      ...(post === "public" || post === "removed" ? { state: "done",
        attempts: 1, allowedBy: { by: "person", release: uid(700) } } : {}),
      ...(post === "failed" ? { state: "failed", attempts: 1,
        allowedBy: { by: "person", release: uid(700) } } : {}) });
  const made = await createCited(r.host.ports.store, r.client,
    {
    ...document("copy-deliverable", r.client, SIGNED),
    key: "rim-202612-002" } as never);
  expect(made).toMatchObject({ ok: true });
  const ask = () => marketingChanges(r.ports as any).ask({
    session: r.owner, client: r.client, id: uid(500),
    about: { type: "piece", action: act.id }, wordsData: WORDS });
  const env = async () => ((await r.host.ports.store.list(r.client,
    "document")) as any).records.find((x: any) =>
    x.record.envelope.artifact === "copy-deliverable"
    && x.record.key === "rim-202612-002").record.envelope;
  const rows = async () => ((await r.host.ports.store.list(r.client,
    "alarm")) as any).records.map((x: any) => x.record);
  return { r, ask, env, rows };
}

describe("a released part of a post sent back", () => {
  it("goes to its maker, and stands again if unchanged", async () => {
    const x = await rig("ready");
    const first: any = await x.ask();
    expect(first.ok ? "" : first.message).toBe("");
    const back = await x.env();
    expect(back.status).toBe("changes-requested");
    expect([back.release, back.clientApproval, back.signOff])
      .toEqual([undefined, undefined, undefined]);
    expect((await x.rows()).filter((a: any) =>
      a.subject.startsWith("sent back "))).toEqual([]);
    const kept = await x.r.host.ports.store.transaction(x.r.client,
      (tx) => marketingUnchanged(tx, { client: x.r.client,
        artifact: "copy-deliverable", version: 2, key: "rim-202612-002",
        reason: "the words are right", at: "2026-12-06T10:00:00Z" }));
    expect((kept as any).ok ? "" : (kept as any).message).toBe("");
    expect(await x.env()).toMatchObject(SIGNED);
  });
  it("is refused for a post already out, and a person is told", async () => {
    const x = await rig("public");
    const got: any = await x.ask();
    expect(got).toMatchObject({ ok: false, code: "action-closed" });
    expect((await x.env()).status).toBe("released");
    expect(await x.rows()).toMatchObject([{ subject:
      `too late ${uid(500)}`, owner: "account-manager",
      figures: expect.stringContaining(WORDS) }]);
  });

  it("goes the normal way for a post that failed: it is not out",
    async () => {
      const x = await rig("failed");
      const got: any = await x.ask();
      expect(got.ok ? "" : got.message).toBe("");
      expect((await x.env()).status).toBe("changes-requested");
    });
  it("says a removed post was taken down, never that it went out",
    async () => {
      const x = await rig("removed");
      const got: any = await x.ask();
      expect(got.message).toContain("was taken down");
      expect(got.message).not.toContain("gone out");
      expect((await x.rows())[0].figures).toContain("taken down");
    });
  it("has a too-late row the account manager can close", async () => {
    expect(marketingClosedByHand(`too late ${uid(500)}`)).toBe(true);
  });
});
