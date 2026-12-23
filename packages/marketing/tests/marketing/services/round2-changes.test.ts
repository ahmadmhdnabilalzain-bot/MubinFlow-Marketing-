// A change sent again after it succeeded answers that success.
import { describe, expect, it } from "vitest";
import { marketingChanges } from "../../../src/marketing";
import { fx, uid } from "../kit";
import { document, peopleRig, setSwitch, storePost } from "./people-kit";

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

describe("a retry of a change that succeeded", () => {
  it("answers success again and records it once", async () => {
    const r = await rigged();
    expect(await piece(r, r.owner)).toMatchObject({ ok: true });
    expect(await piece(r, r.owner)).toEqual({ ok: true, id: uid(500) });
    const trail: any = await r.host.ports.audit.list(r.client);
    expect(trail.entries.filter((e: any) => e.kind === "release"
      && e.refersTo.includes(r.act.id))).toHaveLength(1);
  });
  it("is no success for other words under the same id", async () => {
    const r = await rigged();
    await piece(r, r.owner);
    expect(await piece(r, r.owner, { wordsData: "Something else." }))
      .toMatchObject({ ok: false });
  });
});
