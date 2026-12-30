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
  STORY,
  chatRig, opening, scripted, verdicts, type Script,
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
  privateData: false, face: false, child: false };

/** A chat with a looker and one upload already in the record. */
async function withLook(steps: Script[], seen = look,
  second?: "yes" | "no" | "unclear") {
  const r = await t9Rig({});
  const chat = marketingIntakeChat({ ports: r.ports,
<<<<<<< HEAD
    agent: scripted(...steps).agent, reviewer: verdicts(YES).reviewer,
    looker: async () => seen,
    ...(second ? { second: async () => [{ picture: "*", says: second,
      condition: false }] } : {}) });
||||||| merged common ancestors
    agent: scripted(...steps).agent, reviewer: verdicts(YES).reviewer,
    looker: async () => seen });
=======
    agent: opening(scripted(...steps).agent), reviewer: verdicts(YES).reviewer,
    looker: async () => seen });
>>>>>>> origin/claude/w-fourth-join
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
  const WORDS = `here they are ${LIKES} ${STORY}`;
  const file = [{ name: "booking.png", bytes: new Uint8Array([1, 2]) }];
  const met = { ...SCREENS, status: "met" as const };
  const claim = { need: "screens", name: "booking.png" };

  it("files an upload that passed the look, with its source",
    async () => {
      const { chat } = await withLook([() => ({ say: "Hello." }),
        ready({ needs: [met], materials: [claim] })]);
<<<<<<< HEAD
      const r = await chat.upload(CLIENT, file, `here they are ${LIKES}`);
      expect(r.ok && r.state.materials?.[0], JSON.stringify(r)).toMatchObject({
||||||| merged common ancestors
      const r = await chat.upload(CLIENT, file, `here they are ${LIKES}`);
      expect(r.ok && r.state.materials?.[0]).toMatchObject({
=======
      const r = await chat.upload(CLIENT, file, WORDS);
      if (!r.ok) throw new Error(r.message);
      expect(r.state.materials?.[0]).toMatchObject({
>>>>>>> origin/claude/w-fourth-join
        need: "screens", name: "booking.png", source: "client-upload" });
    });

  it("refuses a need marked met with no file behind it", async () => {
    const { chat } = await withLook([() => ({ say: "Hello." }),
      ready({ needs: [met] })]);
    const r = await chat.upload(CLIENT, file, WORDS);
    expect(r.ok).toBe(false);
  });

  it.each([["weak", { ...look, sharp: false }],
    ["another firm's", { ...look, own: false }],
    ["private data", { ...look, privateData: true }]])(
    "refuses a %s picture", async (_n, seen) => {
      const { chat } = await withLook([() => ({ say: "Hello." }),
        ready({ needs: [met], materials: [claim] })], seen);
      const r = await chat.upload(CLIENT, file, WORDS);
      expect(r.ok).toBe(false);
    });

  const PAGE = "https://demo.example.ae/";
  const address = { need: "screens", name: claim.name, address: PAGE };
  /** We ask about `page`, the client answers, the agent claims it. */
  async function captured(answer: string, page = PAGE,
    says: "yes" | "no" | "unclear" = "yes", quoted?: string) {
    const claimed = quoted ? { ...address, permission: quoted } : address;
    const { chat } = await withLook([() => ({ say: "Hello." }),
      () => ({ say: "May we take screens from that page?",
        ...(page ? { asks: { kind: "page" as const, of: page } } : {}) }),
      ready({ needs: [met], materials: [claimed],
        consent: [{ picture: PAGE, says },
          { picture: "*", says: "not_mentioned" }] })], look, says);
    await chat.upload(CLIENT, file, `here they are ${LIKES}`);
    const r = await chat.reply(CLIENT, answer);
    const held = await chat.state(CLIENT);
    return { r, materials: held.ok ? held.record.materials ?? [] : [] };
  }

  it.each(["yes please", "نعم"])(
    "captures a public page on the client's plain yes: %s", async (w) => {
      const c = await captured(w);
      expect(c.materials, JSON.stringify(c.r)).toMatchObject([{
        source: "public-capture", permission: w }]);
    });

  it.each(["no", "لا", "yes, except the prices page", "who sees it?"])(
    "captures nothing on: %s", async (w) => {
      expect((await captured(w, PAGE, "unclear")).materials).toEqual([]);
    });

  // the gate's own refusal: both seats say yes and it still takes
  // nothing, for no question about that page was ever put to them
  it("refuses \"please do\" for a page nobody asked about", async () => {
    const c = await captured("please do", "", "yes", "please do");
    expect(c.materials, JSON.stringify(c.r)).toEqual([]);
    expect(JSON.stringify(c.r)).toContain("has not said yes to it");
  });

  it("a yes with no question about that page captures nothing",
    async () => {
      expect((await captured("yes", "")).materials).toEqual([]);
      expect((await captured("yes", "https://other.example.ae/"))
        .materials).toEqual([]);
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
