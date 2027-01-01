// A client who confirmed the list can change it before work starts
// (LEDGER 4pr): the chat reopens through a coded door; the old signed
// intake is kept as superseded, the confirmation is cleared and the
// client must type the confirming word again before a new hand-over.
import { describe, expect, it } from "vitest";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, heldRig,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const ask = (say: string) => () => ({ say });
const LIST2 = [...GUARD.deliverables, "A second landing page"];
const READ2 = `We deliver: ${LIST2.join(", ")}.`;
const fin = (read: string, list: string[]) => () => ({ say: read,
  floor: NEW_FLOOR, brief: BRIEF, brandSource: BRAND_NONE, ...GUARD,
  deliverables: list, ready: true });
const first = fin(`We deliver: ${GUARD.deliverables.join(", ")}.`,
  GUARD.deliverables);

/** A chat confirmed and handed over, then two scripted turns. */
async function handed(more: (() => object)[] = []) {
  const rig = await heldRig([ask("Hi"), first, fin(READ2, LIST2),
    ...more] as never);
  await rig.chat.start(OPEN);
  await rig.chat.reply(CLIENT, "everything");
  await rig.chat.confirm(CLIENT, "Confirmed");
  const h = await rig.chat.handOver(CLIENT);
  if (!h.ok) throw new Error(h.message);
  return { rig, ref: h.ref };
}

describe("reopen", () => {
  it("refuses an unknown chat and one never confirmed", async () => {
    const rig = await heldRig([ask("Hi"), first]);
    expect(await rig.chat.reopen("nobody", "x")).toMatchObject({
      ok: false, code: "no-chat" });
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, "everything");
    expect(await rig.chat.reopen(CLIENT, "add a page")).toMatchObject({
      ok: false, code: "not-confirmed" });
  });
  it("opens a confirmed chat: confirmation cleared, history kept",
    async () => {
      const rig = await heldRig([ask("Hi"), first, fin(READ2, LIST2)]);
      await rig.chat.start(OPEN);
      await rig.chat.reply(CLIENT, "everything");
      await rig.chat.confirm(CLIENT, "Confirmed");
      const r = await rig.chat.reopen(CLIENT, "I like horizonx.so too");
      if (!r.ok) throw new Error(r.message);
      expect(r.state).toMatchObject({ status: "open", ready: true });
      expect(r.state.confirmedAt).toBeUndefined();
      expect(r.state.deliverables?.confirmedAt).toBeUndefined();
      expect(r.state.deliverables?.confirmedSha256).toBeUndefined();
      expect(r.state.deliverables?.list).toEqual(LIST2);
      expect(r.state.reopenings).toEqual([{ at: expect.any(String),
        reason: "I like horizonx.so too" }]);
    });
  it("keeps the old signed file as superseded, never deleted",
    async () => {
      const { rig, ref } = await handed();
      const r = await rig.chat.reopen(CLIENT, "add a second page");
      if (!r.ok) throw new Error(r.message);
      expect(r.state.reopenings?.[0]?.supersededRef).toBe(ref);
      expect(r.state.signedRef).toBeUndefined();
      expect((await rig.r.ports.files.read(CLIENT, ref)).ok).toBe(true);
    });
  it("works again for reply and upload; the agent reads the list back",
    async () => {
      const { rig } = await handed([ask("Noted"), ask("Got the file")]);
      await rig.chat.reopen(CLIENT, "add a second page");
      expect((await rig.chat.reply(CLIENT, "and a blog")).ok).toBe(true);
      const u = await rig.chat.upload(CLIENT, [{ name: "a.txt",
        bytes: new TextEncoder().encode("hello") }]);
      expect(u.ok).toBe(true);
      expect(rig.seen[3]!.state.status).toBe("open");
    });
  it("will not hand over without the client typing the word again",
    async () => {
      const { rig } = await handed();
      await rig.chat.reopen(CLIENT, "add a second page");
      expect(await rig.chat.handOver(CLIENT)).toMatchObject({ ok: false,
        code: "not-ready" });
      // words in the confirm box are kept; they are no yes
      expect((await rig.chat.confirm(CLIENT, "one more page")).ok).toBe(true);
      expect(await rig.chat.handOver(CLIENT)).toMatchObject({ ok: false,
        code: "not-ready" });
      expect((await rig.chat.confirm(CLIENT, "Confirmed")).ok).toBe(true);
      const h = await rig.chat.handOver(CLIENT);
      expect(h.ok && h.signed.deliverables.list).toEqual(LIST2);
    });
});
