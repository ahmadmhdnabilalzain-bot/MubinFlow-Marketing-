// LEDGER 4ph, 4pi: the intake agent asks what the business does first,
// in an open question, and keeps the client's own words. The sector it
// resolves them to is on the signed intake and the code refuses to go
// on without it. A business outside our list gets a new sector id;
// the order is never refused for it. `general` is not a sector.
import { describe, expect, it } from "vitest";
import { yesReviewer,
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, SECTOR, YES,
  chatRig, scriptedWith,
} from "./intake-chat-kit";
import {
  marketingChatProblems, marketingIntakeChat, marketingSignIntake,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const FIN = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
  brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true };

async function rigRaw(...steps: Parameters<typeof scriptedWith>[1][]) {
  const r = await t9Rig({});
  const s = scriptedWith(false, ...steps);
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: yesReviewer });
  return { chat, seen: s.seen };
}

describe("the sector is asked first", () => {
  it("takes no floor fact, brief or ready before it", async () => {
    const rig = await rigRaw(() => ({ say: "Hello, what do you do?" }),
      () => FIN, () => ({ say: "What does the business do?" }));
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "I need a site");
    expect(r.ok && r.state.sector).toBeFalsy();
    expect(rig.seen[2]!.notice).toMatch(/ask first.*what the business does/);
  });

  it("keeps the client's words and the sector on the record", async () => {
    const words = "We fix teeth: a dental clinic in Dubai Marina.";
    const rig = await rigRaw(() => ({ say: "What does the business do?" }),
      () => ({ say: "Thanks. Do you have a website?",
        sector: { words, id: "health" } }));
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, words);
    expect(r.ok && r.state.sector).toBe("health");
    expect(r.ok && r.state.sectorWords).toBe(words);
    expect(r.ok && r.state.sectorNew).toBe(false);
  });

  it("gives the agent the sectors we hold, never the client", async () => {
    const rig = await rigRaw(() => ({ say: "What does the business do?" }));
    await rig.chat.start(OPEN);
    expect(rig.seen[0]!.sectors).toContain("health");
    expect(rig.seen[0]!.sectors).not.toContain("general");
  });

  it("makes a new sector for a business outside our list", async () => {
    const words = "We sell falconry supplies: hoods, jesses and perches.";
    const rig = await rigRaw(() => ({ say: "What does the business do?" }),
      () => ({ say: "Falconry, lovely. A website?",
        sector: { words, id: "falconry-supplies" } }));
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, words);
    expect(r.ok && r.state.sector).toBe("falconry-supplies");
    expect(r.ok && r.state.sectorNew).toBe(true);
  });

  it("refuses general, and no words", async () => {
    const rig = await rigRaw(() => ({ say: "What do you do?" }),
      () => ({ say: "ok", sector: { words: "stuff", id: "general" } }),
      () => ({ say: "ok", sector: { words: " ", id: "health" } }),
      () => ({ say: "again?" }));
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, "stuff");
    expect(rig.seen[2]!.notice).toMatch(/kebab-case id that is not/);
    await rig.chat.reply(CLIENT, "stuff");
    expect(rig.seen[3]!.notice).toMatch(/own words/);
  });

  it("cannot be signed without it", async () => {
    const rig = await chatRig([() => ({ say: "Hello" }),
      () => FIN]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "all of it");
    if (!r.ok) throw new Error(r.message);
    const bare = { ...r.state };
    delete (bare as { sector?: string }).sector;
    expect(marketingChatProblems(bare).join()).toMatch(/sector is not rec/);
    expect(marketingSignIntake(bare, "2026-12-18T09:00:00.000Z").ok)
      .toBe(false);
    expect(SECTOR.id).toBe("food-drink");
  });
});

describe("no list of sectors reaches the client", () => {
  it("no 4pi: refuses a reply that lists our sectors", async () => {
    const list = "Which one are you: health, law, property, software or "
      + "Food and drink?";
    const rig = await rigRaw(() => ({ say: list }),
      () => ({ say: "What does the business do?" }));
    const r = await rig.chat.start(OPEN);
    expect(JSON.stringify(r)).not.toContain("Which one are you");
    expect(rig.seen[1]!.notice).toMatch(/never a list of sectors/);
  });
});
