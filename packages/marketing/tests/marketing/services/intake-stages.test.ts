// The staged questions and their guardrails (LEDGER 4pj): the code
// refuses an order while a required answer is empty, the sector is
// unset, the assets are not recorded, no reference sites or style
// direction is given, or the deliverable list is not confirmed by the
// client on the list as it now stands. Same pattern for every service.
import { describe, expect, it } from "vitest";
import {
  marketingClientLine,
  MARKETING_INTAKE_FIELDS, MARKETING_INTAKE_SERVICES,
  MarketingSignedIntake, type MarketingIntakeService,
  marketingChatKey, marketingChatRef,
} from "@payroll/contract";
import {
  marketingChatProblems, marketingIntakeSet, marketingScopeReadBack,
  marketingSignIntake,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, LIST, READBACK, chatRig,
} from "./intake-chat-kit";

const OPEN = (service: MarketingIntakeService) => ({ client: CLIENT,
  order: "o-1", service });
const ask = (say: string) => () => ({ say });

// the card questions of a logo order take only an answer of their kind
const CARD: Record<string, string> = {
  cardPeople: "Salma Al Mansoori, Founder", cardFaces: "two",
  cardQr: "no", cardSize: "yes" };

/** An answer for every question of a service's set. */
function answers(service: MarketingIntakeService) {
  const c = MARKETING_INTAKE_FIELDS[service];
  return [...c.required, ...c.optional].map((field) => ({ field,
    value: field === "site" && c.site ? "none"
      : field === "notReady" ? "nothing"
      : CARD[field] ?? `answer for ${field}` }));
}
const turn = (s: MarketingIntakeService, over: object = {}) => () => ({
  say: `Shall I send this? ${READBACK}`, floor: answers(s), brief: BRIEF,
  ...(MARKETING_INTAKE_FIELDS[s].brandSource ? { brandSource: BRAND_NONE }
    : {}), ...GUARD, ready: true, ...over });

async function whole(s: MarketingIntakeService, over: object = {},
  said = "everything, in one go") {
  const rig = await chatRig([ask("Tell me about the business."),
    turn(s, over)]);
  await rig.chat.start(OPEN(s));
  // the chat of a service keeps its own key (LEDGER 5di, 4rk)
  const ref = marketingChatRef(CLIENT, s);
  const r = await rig.chat.reply(ref, said);
  if (!r.ok) throw new Error(r.message);
  return { rig, st: r.state, ref };
}

describe.each([...MARKETING_INTAKE_SERVICES])("%s", (service) => {
  it("is ready only with every required answer, and each one blocks",
    async () => {
      const { st } = await whole(service);
      expect(st.ready).toBe(true);
      expect(marketingChatProblems(st, true)).toEqual([]);
      for (const f of MARKETING_INTAKE_FIELDS[service].required) {
        const { [f]: _gone, ...rest } = st.floor;
        const p = marketingChatProblems({ ...st, floor: rest }, true);
        expect(p.join("|")).toContain(f);
      }
    });
  it("signs a confirmed chat for this service", async () => {
    const { rig, ref } = await whole(service);
    expect((await rig.chat.confirm(ref, "Confirmed")).ok).toBe(true);
    const h = await rig.chat.handOver(ref);
    if (!h.ok) throw new Error(h.message);
    const signed = MarketingSignedIntake.parse(h.signed);
    expect(signed.service).toBe(service);
    // a logo list also names who gets a card, and says whether the
    // stamp is in the delivery
    expect(signed.deliverables.list).toEqual([...LIST,
      ...(service === "logo-identity" ? ["Business card and e-mail "
        + `signature for: ${CARD["cardPeople"]}`, marketingClientLine(
        "intake-logo-identity.stamp.waits").en] : [])]);
    expect(signed.benchmarks).toHaveLength(1);
  });
});

describe("the sector (LEDGER 4ph, 4pi)", () => {
  it("is asked by the first question and recorded in its own field, "
    + "not as an answer of the set", async () => {
    const q = marketingIntakeSet("website").stages[0]!.questions
      .find((x) => x.id === "offer")!;
    expect(q.required).toBe(true);
    const rig = await chatRig([ask("Hi"), turn("website", { floor: [
      ...answers("website"), { field: "sector", value: "bakery" }] }),
    ask("ok")]);
    await rig.chat.start(OPEN("website"));
    await rig.chat.reply(CLIENT, "go");
    expect(rig.seen.at(-1)!.notice).toMatch(/"sector" is not a field/);
    const { st } = await whole("website");
    expect(st.sector).toBe("food-drink");
    expect(st.floor["sector"]).toBeUndefined();
  });
});

describe("no reference sites: three style directions", () => {
  const set = marketingIntakeSet("website");
  const ids = set.guardrails.directions.map((d) => d.id);
  it("blocks while there are neither sites nor a picked direction",
    async () => {
      const { st } = await whole("website");
      expect(st.benchmarks).toHaveLength(1);
      const none = { ...st, benchmarks: [] };
      expect(marketingChatProblems(none, true).join()).toMatch(
        /no reference sites: propose the three style directions/);
      const picked = { ...none, directionPicked: ids[0]! };
      expect(marketingChatProblems(picked, true)).toEqual([]);
    });
  it("offers the three directions to the agent and takes only one of "
    + "them", async () => {
    const rig = await chatRig([ask("Hi"), turn("website", {
      benchmarks: [], directionPick: "made-up-style", ready: false }),
    turn("website", { benchmarks: [], directionPick: ids[1]! })]);
    await rig.chat.start(OPEN("website"));
    const r = await rig.chat.reply(CLIENT, "I don't know what I want");
    expect(rig.seen[2]!.notice).toMatch(/directionPick is one of/);
    expect(r.ok && r.state.directionPicked).toBe(ids[1]);
    expect(r.ok && r.state.ready).toBe(true);
    expect(ids).toHaveLength(3);
  });
});

describe("the logo intake's old-mark question (4wy: no naming)", () => {
  const qs = () => marketingIntakeSet("logo-identity").stages
    .flatMap((st) => st.questions);
  it("is asked, is optional, and is held in English until its "
    + "Arabic is written (4wa); no name is offered", () => {
    expect(qs().some((x) => x.field === "naming")).toBe(false);
    for (const f of ["oldmark"]) {
      const q = qs().find((x) => x.field === f);
      expect(q?.required, f).toBe(false);
      expect(MARKETING_INTAKE_FIELDS["logo-identity"].optional).toContain(f);
      expect(MARKETING_INTAKE_FIELDS["logo-identity"].required)
        .not.toContain(f);
      expect(q!.ar).toEqual(q!.en);
    }
  });
  it("lands in the chat's floor under its key", async () => {
    const { st } = await whole("logo-identity");
    expect(st.floor["oldmark"]?.value).toBe("answer for oldmark");
    expect(marketingChatProblems(st, true)).toEqual([]);
  });
});

describe("the logo intake's rival logos question", () => {
  const qs = () => marketingIntakeSet("logo-identity").stages
    .flatMap((st) => st.questions);
  const png = { name: "cup.png", bytes: new Uint8Array([137, 80, 78, 71]) };

  it("is asked and is optional", () => {
    const q = qs().find((x) => x.field === "rivalLogos");
    expect(q?.required).toBe(false);
    expect(q?.en.join(" ")).toMatch(/rivals we must not look like/);
    expect(MARKETING_INTAKE_FIELDS["logo-identity"].optional)
      .toContain("rivalLogos");
  });

  it("keeps its files in their own field", async () => {
    const rig = await chatRig([ask("Hi"), ask("Noted"), ask("Noted")]);
    const ref = marketingChatKey(CLIENT, "logo-identity");
    await rig.chat.start(OPEN("logo-identity"));
    await rig.chat.upload(ref, [png], "our sign");
    const r = await rig.chat.upload(ref, [png], "", "rivalLogos");
    expect(r).toMatchObject({ ok: true });
    expect(r.ok && r.state.uploads.map((u) => u.field))
      .toEqual([undefined, "rivalLogos"]);
  });
});

describe("missing assets", () => {
  it("must be recorded, for copy, photos and logo", async () => {
    const { st } = await whole("website");
    expect(st.assetsMissing).toEqual({ copy: true, photos: false,
      logo: false });
    const lost = { ...st, assetsMissing: undefined };
    expect(marketingChatProblems(lost, true).join()).toMatch(/assets/);
    const rig = await chatRig([ask("Hi"), turn("website", {
      assets: { copy: true } }), ask("Which assets?")]);
    await rig.chat.start(OPEN("website"));
    const r = await rig.chat.reply(CLIENT, "go");
    expect(rig.seen.at(-1)!.notice).toMatch(/assets: say true or false/);
    expect(r.ok && r.state.assetsMissing).toBeUndefined();
  });
  it("is carried by the signed intake", async () => {
    const { rig } = await whole("website", { assets: { copy: true,
      photos: true, logo: false } });
    await rig.chat.confirm(CLIENT, "Confirmed");
    const h = await rig.chat.handOver(CLIENT);
    expect(h.ok && h.signed.assetsMissing).toEqual({ copy: true,
      photos: true, logo: false });
  });
});

describe("the scope lock", () => {
  it("needs the exact list read back in what the agent says",
    async () => {
      const rig = await chatRig([ask("Hi"), turn("website", {
        say: "Shall I send this?" }), ask("Let me read it out.")]);
      await rig.chat.start(OPEN("website"));
      const r = await rig.chat.reply(CLIENT, "go");
      expect(rig.seen.at(-1)!.notice).toMatch(/read the exact list back/);
      expect(r.ok && r.state.ready).toBe(false);
    });
  it("takes a numbered or punctuated read-back, not a paraphrase", () => {
    const d = { list: ["1 landing page", "English and Arabic"],
      sha256: "a".repeat(64) };
    expect(marketingScopeReadBack("1) **1 landing page**; 2) English and "
      + "Arabic.", d)).toBe(true);
    expect(marketingScopeReadBack("One page, in both languages", d))
      .toBe(false);
    expect(marketingScopeReadBack("1 landing page only", d)).toBe(false);
  });
  it("is confirmed only by a yes the client types", async () => {
    const { rig } = await whole("website");
    for (const no of ["Confirmed, but add a blog", "maybe", ""]) {
      expect((await rig.chat.confirm(CLIENT, no)).ok).toBe(false);
    }
    const st = await rig.chat.state(CLIENT);
    expect(st.ok && st.record.status).toBe("open");
    expect((await rig.chat.handOver(CLIENT)).ok).toBe(false);
    expect((await rig.chat.confirm(CLIENT, " confirmed. ")).ok).toBe(true);
    const done = await rig.chat.state(CLIENT);
    expect(done.ok && done.record.deliverables).toMatchObject({
      list: LIST, confirmedAt: expect.any(String) });
  });
  it("takes the Arabic word as well", async () => {
    const { rig } = await whole("website");
    expect((await rig.chat.confirm(CLIENT, "تم التأكيد")).ok).toBe(true);
  });
  it("a list changed after the read-back voids the yes and the "
    + "confirmation", async () => {
    const more = [...LIST, "A blog page"];
    const rig = await chatRig([ask("Hi"), turn("website"),
      turn("website", { say: `Added. ${more.join(", ")}.`,
        deliverables: more, ready: false })]);
    await rig.chat.start(OPEN("website"));
    await rig.chat.reply(CLIENT, "all");
    const r = await rig.chat.reply(CLIENT, "also a blog page");
    expect(r.ok && r.state.deliverables!.list).toEqual(more);
    expect(r.ok && r.state.ready).toBe(false);
    expect(rig.reviews).toHaveLength(1);
    expect(r.ok && r.state.deliverables!.confirmedAt).toBeUndefined();
    expect((await rig.chat.confirm(CLIENT, "Confirmed")).ok).toBe(false);
  });
  it("is checked again at the signing: a changed list is refused",
    async () => {
      const { rig } = await whole("website");
      await rig.chat.confirm(CLIENT, "Confirmed");
      const held = await rig.chat.state(CLIENT);
      if (!held.ok) throw new Error("no chat");
      const st = held.record;
      const at = "2026-12-18T10:00:00.000Z";
      expect(marketingSignIntake(st, at).ok).toBe(true);
      const d = st.deliverables!;
      const edited = { ...st, deliverables: { ...d,
        list: [...d.list, "A free logo"] } };
      expect(marketingSignIntake(edited, at).ok).toBe(false);
      const unconfirmed = { ...st, deliverables: { list: d.list,
        sha256: d.sha256 } };
      const s = marketingSignIntake(unconfirmed, at);
      expect(!s.ok && s.problems.join()).toMatch(/confirming word/);
    });
});

describe("the client's references (decision 4)", () => {
  const say = "I love example.com/a and https://www.example.org/b, and "
    + "@pulse.studio on Instagram.";
  it("are kept as the client typed them, with what it likes", async () => {
    const { st } = await whole("website", { benchmarks: [
      { url: "example.com/a", like: "big photos" },
      { url: "https://example.org/b", like: "clear prices" },
      { url: "example.com/a", like: "duplicate" },
      { handle: "@pulse.studio", platform: "instagram", like: "real" }] },
    say);
    expect(st.benchmarks).toEqual([
      { url: "https://example.com/a", like: "big photos" },
      { url: "https://example.org/b", like: "clear prices" },
      { handle: "@pulse.studio", platform: "instagram", like: "real" }]);
  });
  it("never take a web address the client did not type: a handle "
    + "stays a handle", async () => {
    const rig = await chatRig([ask("Hi"), turn("website", { benchmarks: [
      { url: "https://pulse.studio/", like: "real" }] }), turn("website", {
      benchmarks: [{ url: "example.com/other", like: "x" }] }),
    turn("website", { benchmarks: [{ handle: "@never.said",
      platform: "instagram", like: "x" }] }), ask("ok")]);
    await rig.chat.start(OPEN("website"));
    await rig.chat.reply(CLIENT, "I follow @pulse.studio and example.com/a");
    expect(rig.seen[2]!.notice).toMatch(/not an address the client typed/);
    expect(rig.seen[3]!.notice).toMatch(/not an address the client typed/);
    expect(rig.seen[4]!.notice).toMatch(/not a handle the client typed/);
  });
  it("refuse a word that is not an address, and a site with no "
    + "liking", async () => {
    const rig = await chatRig([ask("Hi"), turn("website", { benchmarks: [
      { url: "my favourite shop", like: "x" }] }), turn("website", {
      benchmarks: [{ url: "example.com", like: "" }] }), ask("ok")]);
    await rig.chat.start(OPEN("website"));
    await rig.chat.reply(CLIENT, "go example.com");
    expect(rig.seen[2]!.notice).toMatch(/is not a web address/);
    expect(rig.seen[3]!.notice).toMatch(/what the client likes/);
  });
});

describe("a service other than the website", () => {
  it("takes only its own fields, and needs no site survey or brand "
    + "source", async () => {
    const rig = await chatRig([ask("Hi"), turn("organic-social", {
      floor: [{ field: "enquiries", value: "x" }] }), ask("ok")]);
    await rig.chat.start(OPEN("organic-social"));
    await rig.chat.reply(marketingChatRef(CLIENT, "organic-social"), "go");
    expect(rig.seen[2]!.notice).toMatch(/"enquiries" is not a field/);
    const { st } = await whole("organic-social");
    expect(st.scenario).toBe("new");
    expect(st.brandSource).toBeUndefined();
    expect(st.study).toBeNull();
  });
});
