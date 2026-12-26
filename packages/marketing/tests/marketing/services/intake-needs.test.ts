// The needs gate of the intake chat (LEDGER 5bw), with the faults
// planted: a must-have left open, a password kept, a page captured
// without a yes, an upload never filed, a "met" with no file.
import { describe, expect, it } from "vitest";
import {
  marketingFindSecrets, marketingIntakeChat, marketingNeedsProblems,
  marketingNeedsTaken, marketingNotAvailable,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, NEEDS, READBACK, YES, LIKES,
  chatRig, scripted, verdicts, type Script,
} from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const SCREENS = { id: "screens", what: "Screens of the booking app",
  step: "website-concept", why: "the page shows the product",
  without: "a screen would be invented", must: true,
  way: "ask" as const, status: "open" as const, file: true };

const ready = (over: object = {}): Script => () => ({ say: READBACK,
  floor: NEW_FLOOR, brief: BRIEF, brandSource: BRAND_NONE, ...GUARD,
  ready: true, ...over });

const look = { shows: "The booking screen", own: true, sharp: true,
  privateData: false };

/** A chat with a looker and one upload already in the record. */
async function withLook(steps: Script[], seen = look) {
  const r = await t9Rig({});
  const chat = marketingIntakeChat({ ports: r.ports,
    agent: scripted(...steps).agent, reviewer: verdicts(YES).reviewer,
    looker: async () => seen });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  return { chat };
}

describe("a must-have that is missing", () => {
  it("keeps concepts from starting and names what is missing",
    async () => {
      const { chat } = await chatRig([() => ({ say: "Hello." }),
        ready({ needs: [...NEEDS, SCREENS] }),
        () => ({ say: "Please send the screens of the booking app." })]);
      await chat.start({ client: CLIENT, order: "o1",
        service: "website" });
      const r = await chat.reply(CLIENT, "Yes, all that.");
      expect(r.ok && r.state.ready).toBe(false);
      const yes = await chat.confirm(CLIENT, "yes");
      expect(yes.ok).toBe(false);
      expect(yes.ok || yes.message).toContain("Screens of the booking app");
    });

  it("is not allowed past by saying nothing about the needs", () => {
    expect(marketingNeedsProblems({ needs: undefined } as never))
      .toEqual([expect.stringContaining("not worked out")]);
  });
});

describe("a way round", () => {
  it("must say how, and tells later agents never to invent", () => {
    const st = { uploads: [], turns: [], needs: [] } as never;
    const gone = { ...SCREENS, way: "cannot" as const,
      status: "met" as const };
    const bare = marketingNeedsTaken(st, { needs: [gone] }, "2026-12-24");
    expect(bare.problems.join()).toContain("goes round it openly");
    const said = marketingNotAvailable({ needs: [{ ...gone,
      around: "No screens: the page shows no product picture." }] } as never);
    expect(Object.keys(said)).toEqual(["Not available: never invent"]);
  });
});

describe("real material", () => {
  const file = [{ name: "booking.png", bytes: new Uint8Array([1, 2]) }];
  const met = { ...SCREENS, status: "met" as const };
  const claim = { need: "screens", name: "booking.png" };

  it("files an upload that passed the look, with its source",
    async () => {
      const { chat } = await withLook([() => ({ say: "Hello." }),
        ready({ needs: [met], materials: [claim] })]);
      const r = await chat.upload(CLIENT, file, `here they are ${LIKES}`);
      expect(r.ok && r.state.materials?.[0]).toMatchObject({
        need: "screens", name: "booking.png", source: "client-upload" });
    });

  it("refuses a need marked met with no file behind it", async () => {
    const { chat } = await withLook([() => ({ say: "Hello." }),
      ready({ needs: [met] })]);
    const r = await chat.upload(CLIENT, file, `here they are ${LIKES}`);
    expect(r.ok).toBe(false);
  });

  it.each([["weak", { ...look, sharp: false }],
    ["another firm's", { ...look, own: false }],
    ["private data", { ...look, privateData: true }]])(
    "refuses a %s picture", async (_n, seen) => {
      const { chat } = await withLook([() => ({ say: "Hello." }),
        ready({ needs: [met], materials: [claim] })], seen);
      const r = await chat.upload(CLIENT, file, `here they are ${LIKES}`);
      expect(r.ok).toBe(false);
    });

  it("captures a public page only on the client's own yes", () => {
    const up = { name: "a.png", ref: "r1", look };
    const q = "May we capture demo.example.ae?";
    const take = (words: string, clientSaid?: object) =>
      marketingNeedsTaken({ uploads: [up], needs: [SCREENS], turns: [
        { from: "agent", text: q }, { from: "client", text: words }],
      } as never, { materials: [{ need: "screens", name: "a.png",
        address: "demo.example.ae", clientSaid }] },
      "2026-12-24T00:00:00Z");
    const yes = "Yes, take them from demo.example.ae";
    const said = (words: string, question = q, answer = "yes") =>
      ({ answer, words, question });
    expect(take(yes).problems.join()).toContain("client's yes");
    // words never typed, and words cut out of a message
    for (const w of ["please do", "Yes, take them"]) {
      expect(take(yes, said(w)).problems.join()).toContain("client's yes");
    }
    for (const w of ["no", "absolutely not", "لا"]) {
      expect(take(w, said(w)).materials).toEqual([]);
    }
    expect(take("ok", said("ok", "Do you like blue?")).materials)
      .toEqual([]);
    expect(take(yes, said(yes)).materials[0]).toMatchObject({
      source: "public-capture", permission: yes });
  });
});

describe("a password typed into the chat", () => {
  it("is not kept, and the client is told", async () => {
    const { chat } = await chatRig([() => ({ say: "Hello." }),
      () => ({ say: "Thank you." })]);
    await chat.start({ client: CLIENT, order: "o1", service: "website" });
    const r = await chat.reply(CLIENT, "The password is Qz9!kettle77");
    expect(JSON.stringify(r)).not.toContain("Qz9!kettle77");
    expect(r.ok && r.say).toContain("did not keep the password");
    const held = await chat.state(CLIENT);
    expect(JSON.stringify(held)).not.toContain("Qz9!kettle77");
  });

  it("is blanked when only the agent saw that it was one", async () => {
    const { chat } = await chatRig([() => ({ say: "Hello." }),
      () => ({ say: "Thank you.", secretSeen: true })]);
    await chat.start({ client: CLIENT, order: "o1", service: "website" });
    await chat.reply(CLIENT, "use Qz9-kettle77 to get in");
    expect(JSON.stringify(await chat.state(CLIENT)))
      .not.toContain("Qz9-kettle77");
  });

  it("is not found in ordinary words", () => {
    expect(marketingFindSecrets("We sell kettles in Ajman")).toEqual([]);
  });
});
