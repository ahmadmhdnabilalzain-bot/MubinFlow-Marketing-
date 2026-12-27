// "ok" confirms the list only when it answers the question that showed
// that very version of it, and nothing came between.
import { describe, expect, it } from "vitest";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, LIST, NEW_FLOOR, READBACK, chatRig,
  type Script,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const ready = (list = LIST, back = READBACK): Script => () => ({
  say: `Shall I send this? ${back}`, floor: NEW_FLOOR, brief: BRIEF,
  brandSource: BRAND_NONE, ...GUARD, deliverables: list, ready: true });

async function shown(...more: Script[]) {
  const rig = await chatRig([() => ({ say: "What does the business do?" }),
    ready(), ...more]);
  await rig.chat.start(OPEN);
  await rig.chat.reply(CLIENT, "A bakery");
  const state = async () => {
    const s = await rig.chat.state(CLIENT);
    if (!s.ok) throw new Error(s.message);
    return s.record;
  };
  return { rig, state };
}

describe("ok and the list", () => {
  it("ok to another question confirms nothing", async () => {
    const t = await shown(() => ({ say: "Do you also sell coffee?" }));
    await t.rig.chat.reply(CLIENT, "One thing first");
    const r = await t.rig.chat.confirm(CLIENT, "ok");
    expect(r).toMatchObject({ ok: false, code: "not-ready" });
    expect((await t.state()).confirmedAt).toBeUndefined();
  });

  it("an ok for an older list confirms nothing", async () => {
    const longer = [...LIST, "One more page"];
    const t = await shown(ready(longer,
      `${READBACK}\nOne more page`));
    const old = (await t.state()).deliverables!.sha256;
    await t.rig.chat.reply(CLIENT, "Add one more page");
    const now = await t.state();
    expect(now.ready).toBe(true);
    expect(now.deliverables!.sha256).not.toBe(old);
    for (const r of [await t.rig.chat.confirm(CLIENT, "ok", false, old),
      await t.rig.chat.approve(CLIENT, old)]) {
      expect(r).toMatchObject({ ok: false, code: "list-changed" });
    }
    expect((await t.state()).confirmedAt).toBeUndefined();
    const yes = await t.rig.chat.confirm(CLIENT, "ok", false,
      now.deliverables!.sha256);
    expect(yes.ok).toBe(true);
  });
});
