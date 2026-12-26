// The payment door reads the list (5dq): payment needs a confirmed
// brief (signup flow), and no brief is confirmed while a line is open.
import { describe, expect, it } from "vitest";
import { marketingChatProblems }
  from "../../../src/marketing/services/intake-chat-fields";
import { marketingIntakeOpen }
  from "../../../src/marketing/services/intake-lines";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, chatRig,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const READ = `We deliver: ${GUARD.deliverables.join(", ")}.`;
const turn = (floor: typeof NEW_FLOOR) => () => ({ say: READ, floor,
  brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true });

async function run(floor: typeof NEW_FLOOR) {
  const rig = await chatRig([() => ({ say: "Hi" }), turn(floor)]);
  await rig.chat.start(OPEN);
  await rig.chat.reply(CLIENT, "everything");
  const c = await rig.chat.confirm(CLIENT, "Confirmed");
  return { rig, c };
}

describe("the door reads the list", () => {
  it("confirms when every line is in hand", async () => {
    const { c } = await run(NEW_FLOOR);
    expect(c.ok).toBe(true);
  });
  it("refuses while one line is open, and names it", async () => {
    const { c, rig } = await run(NEW_FLOOR.filter(
      (f) => f.field !== "approver"));
    expect(c.ok).toBe(false);
    const got = await rig.chat.state(CLIENT);
    const st = got.ok ? got.record : undefined;
    expect(marketingIntakeOpen(st!)).toContain("approver");
    expect(marketingChatProblems(st!).join(" ")).toContain("approver");
  });
});
