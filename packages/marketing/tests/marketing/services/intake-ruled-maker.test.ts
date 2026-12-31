// A brief ruled not to stand: the onboarding agent's next turn gets the
// manager's words whole, beside the brief it has to change.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingIntakeChat, type MarketingIntakeRuler,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, LIKES, NEW_FLOOR, READBACK, STORY,
  opening, scripted, verdicts,
} from "./intake-chat-kit";
import { worldAnswers, worldPages } from "../site-world";

const RULED = "Name the audience in the brief's first line.";
const RULER: MarketingIntakeRuler = pointedSeats({
  rule: async () => ({ enough: false, words: RULED }),
  have: async (who) => ({ confirmed: true, words: `${who} has it.` }),
});
const fin = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
  brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true,
  words: "I checked the brief again." };

describe("an intake brief ruled not to stand", () => {
  it("hands the onboarding agent the ruling whole", async () => {
    const r = await t9Rig({ site: { world: worldAnswers(worldPages()) } });
    const s = scripted(() => fin);
    const chat = marketingIntakeChat({ ports: r.ports, agent: opening(s.agent),
      reviewer: verdicts({ enough: false, gaps: ["no audience"],
        words: "No audience." }).reviewer, ruler: RULER });
    await chat.start({ client: CLIENT, order: "o-1", service: "website" });
    for (let n = 0; n < 4; n += 1) {
      await chat.reply(CLIENT, `All of it, again ${n}. ${LIKES} ${STORY}`);
    }
    const notices = s.seen.map((i) => i.notice ?? "");
    expect(notices.at(-1)).toContain(RULED);
  });
});
