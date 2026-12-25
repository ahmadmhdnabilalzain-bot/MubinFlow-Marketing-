// The intake chat (LEDGER 4lm, 4lq, 4ls): the gates are held by the
// code whatever the agent says. The floor, the survey for an upgrade,
// the reviewer's recorded yes for the brief as it stands, and the
// client's confirmation each stop the hand-over; a new site needs no
// survey. The agent's words and headings are its own.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MarketingSignedIntake } from "@payroll/contract";
import {
  marketingChatProblems, marketingChatTurnShape, marketingLogoFound,
  marketingSignIntake,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRAND_OWN, BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, SITE,
  UPGRADE_FLOOR, YES, chatRig,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const ask = (say: string) => () => ({ say });
const fin = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
  brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true };

async function ready(rig: Awaited<ReturnType<typeof chatRig>>) {
  await rig.chat.start(OPEN);
  const r = await rig.chat.reply(CLIENT, "Everything, in one go.");
  if (!r.ok) throw new Error(r.message);
  return r.state;
}

describe("the floor", () => {
  it("refuses ready while a floor fact is missing, and does not ask "
    + "the reviewer", async () => {
    const rig = await chatRig([ask("Hello, what do you do?"),
      () => ({ say: `Done? ${READBACK}`, ready: true, brief: BRIEF,
        ...GUARD, floor: [NEW_FLOOR[0]!, NEW_FLOOR[2]!] }),
      ask("And the language?")]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "cakes");
    expect(r.ok && r.state.ready).toBe(false);
    expect(rig.seen[2]!.notice).toMatch(
      /required answers not given: .*language/);
    expect(rig.reviews).toHaveLength(0);
    expect((await rig.chat.confirm(CLIENT, "Confirmed")).ok).toBe(false);
  });
  // the phone, e-mail, address and hours of the site, asked before
  // payment: the brief does not close without an answer
  it("needs the public details, and takes \"not given\"", async () => {
    const without = NEW_FLOOR.filter((f) => f.field !== "publicDetails");
    const rig = await chatRig([() => ({ ...fin, floor: without })]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "Everything, in one go.");
    expect(r).toMatchObject({ ok: false,
      message: "not ready: required answers not given: publicDetails" });
    const said = await chatRig([() => ({ ...fin, floor: [...without,
      { field: "publicDetails", value: "not given" }] })]);
    await ready(said);
    expect((await said.chat.confirm(CLIENT, "Confirmed")).ok).toBe(true);
  });

  it("takes no public phone or e-mail the client did not write", async () => {
    const own = (said: string) => chatRig([() => ({ ...fin,
      floor: [...NEW_FLOOR.filter((f) => f.field !== "publicDetails"),
        { field: "publicDetails", value: "050 111 2222, me@acc.example" }] })])
      .then(async (rig) => {
        await rig.chat.start(OPEN);
        return rig.chat.reply(CLIENT, said);
      });
    const made = await own("Use what you have.");
    expect(made).toMatchObject({ ok: false });
    expect(JSON.stringify(made)).toContain("never take it from the sign-up");
    expect(await own("Show +971 50 111 2222 and Me@acc.example"))
      .toMatchObject({ ok: true });
  });
  it("records nothing before the client speaks", async () => {
    const rig = await chatRig([
      () => ({ say: "Hi", floor: [NEW_FLOOR[0]!] }), ask("Hi")]);
    const s = await rig.chat.start(OPEN);
    expect(s.ok && s.state.floor).toEqual({});
    expect(rig.seen[1]!.notice).toMatch(/before the client speaks/);
  });
  it("takes only floor facts there; the rest goes in the brief",
    async () => {
      const rig = await chatRig([ask("Hello"), () => ({ say: "y",
        floor: [{ field: "colour", value: "gold" }] }), ask("z")]);
      await rig.chat.start(OPEN);
      await rig.chat.reply(CLIENT, "hello");
      expect(rig.seen[2]!.notice).toMatch(/not a field of the questions/);
    });
  it("lets the agent ask whatever it likes: no question count, no "
    + "values", async () => {
    const rig = await chatRig([ask("Who? What? Why? Where?")]);
    const s = await rig.chat.start(OPEN);
    expect(s.ok && s.say).toBe("Who? What? Why? Where?");
  });
});

describe("a new site (no site, no survey)", () => {
  it("hands over with the reviewer's yes and the client's confirm",
    async () => {
      const rig = await chatRig([ask("Tell me about the business."),
        () => fin]);
      const st = await ready(rig);
      expect(st).toMatchObject({ scenario: "new", ready: true });
      expect((await rig.r.ports.store.get(CLIENT, "site-survey", CLIENT)).ok)
        .toBe(false);
      expect(rig.reviews[0]).toMatchObject({ scenario: "new",
        brief: { "The business": expect.any(String) } });
      expect(Object.keys(rig.reviews[0]!)).not.toContain("turns");
      expect((await rig.chat.confirm(CLIENT, "Confirmed")).ok).toBe(true);
      const h = await rig.chat.handOver(CLIENT);
      if (!h.ok) throw new Error(h.message);
      expect(MarketingSignedIntake.parse(h.signed)).toBeTruthy();
      expect(h.signed).toMatchObject({ scenario: "new",
        websiteStudy: null, review: { enough: true, by: "account-manager" } });
    });
});

describe("an upgrade (the site is surveyed)", () => {
  const give = UPGRADE_FLOOR;
  it("runs the survey when the site is given and shows the agent its "
    + "facts; the study is in the signed intake", async () => {
    const rig = await chatRig([ask("Do you have a site?"),
      () => ({ say: "Looking.", floor: give, brief: BRIEF }),
      () => ({ say: `Confirm? ${READBACK}`, ready: true, brief: BRIEF,
        brandSource: BRAND_OWN, ...GUARD })]);
    const st = await ready(rig);
    expect(st.scenario).toBe("upgrade");
    expect(st.study?.read).toBe(true);
    expect((await rig.r.ports.store.get(CLIENT, "site-survey", CLIENT)).ok)
      .toBe(true);
    expect(rig.seen[2]!.siteFacts.map((f) => f.id)).toContain("text-plan");
    await rig.chat.confirm(CLIENT, "Confirmed");
    const h = await rig.chat.handOver(CLIENT);
    expect(h.ok && h.signed.websiteStudy).toMatchObject({ read: true,
      pages: 30 });
  });
  it("cannot hand over a record that has the site but no survey",
    async () => {
      const rig = await chatRig([ask("x"), () => fin]);
      const st = await ready(rig);
      const bad = { ...st, floor: { ...st.floor, site: { value: SITE,
        at: st.floor["site"]!.at } }, scenario: "upgrade" as const };
      expect(marketingChatProblems(bad).join()).toMatch(
        /an upgrade needs the survey/);
    });
  it("says plainly when the site cannot be read, and goes on",
    async () => {
      const rig = await chatRig([ask("Site?"), () => ({ say: "ok",
        floor: [...NEW_FLOOR.slice(0, 2), { field: "site",
          value: "https://no-such-site.example/" }], brief: BRIEF }),
      ask("What went wrong with it?")]);
      await rig.chat.start(OPEN);
      const r = await rig.chat.reply(CLIENT, "https://no-such-site.example/");
      expect(r.ok && r.state.study).toMatchObject({ read: false });
    });
});

describe("the reviewer's gate", () => {
  it("sends its gaps back to the agent, which asks in its own words",
    async () => {
      const rig = await chatRig([ask("Business?"), () => fin,
        () => ({ say: "One more thing: do you have photos?" }),
        () => ({ ...fin, say: `Now? ${READBACK}` })],
      [{ enough: false, gaps: ["no photos or words held"] }, YES]);
      await rig.chat.start(OPEN);
      const a = await rig.chat.reply(CLIENT, "all of it");
      expect(a.ok && a.say).toBe("One more thing: do you have photos?");
      expect(a.ok && a.state.ready).toBe(false);
      expect(rig.seen[2]!.notice).toMatch(/no photos or words held/);
      expect((await rig.chat.confirm(CLIENT, "Confirmed")))
        .toMatchObject({ ok: false, code: "not-ready" });
      const b = await rig.chat.reply(CLIENT, "yes, I have photos");
      expect(b.ok && b.state.ready).toBe(true);
    });
  it("will not hand over or confirm without a recorded yes, and a "
    + "later change of the brief takes the yes away", async () => {
    const rig = await chatRig([ask("x"), () => fin, () => ({
      say: "I changed a heading.", brief: [{ heading: "Pages wanted",
        text: "Home, shop, blog." }] }), () => fin],
    [YES]);
    await ready(rig);
    const c = await rig.chat.reply(CLIENT, "add a blog");
    expect(c.ok && c.state.ready).toBe(false);
    expect((await rig.chat.confirm(CLIENT, "Confirmed")).ok).toBe(false);
    expect((await rig.chat.handOver(CLIENT)).ok).toBe(false);
    expect(rig.reviews).toHaveLength(1);
  });
  it("refuses loudly when the reviewer fails", async () => {
    const rig = await chatRig([ask("x"), () => fin],
      [new Error("reviewer down") as never]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "all");
    expect(r).toMatchObject({ ok: false, code: "agent-refused" });
    expect((r as { message: string }).message).toMatch(/reviewer down/);
  });
  it("closes the chat after the client confirms", async () => {
    const rig = await chatRig([ask("x"), () => fin]);
    await ready(rig);
    await rig.chat.confirm(CLIENT, "Confirmed");
    expect(await rig.chat.reply(CLIENT, "wait")).toMatchObject({
      ok: false, code: "closed" });
  });
});

describe("uploads", () => {
  it("keeps the file, reads it and tells the agent", async () => {
    const rig = await chatRig([ask("Hi"), ask("Thanks for the list.")],
      [YES], { reader: true });
    await rig.chat.start(OPEN);
    const r = await rig.chat.upload(CLIENT, [{ name: "products.csv",
      bytes: new TextEncoder().encode("cake,60\nbread,12") }], "my list");
    if (!r.ok) throw new Error(r.message);
    expect(r.state.uploads[0]).toMatchObject({ name: "products.csv",
      read: true, summary: "cake,60 bread,12" });
    expect(rig.seen.at(-1)!.state.turns.at(-1)!.text).toMatch(
      /uploaded products.csv: cake,60/);
  });
  it("says so when no reader can read the file", async () => {
    const rig = await chatRig([ask("Hi"), ask("Could you send it as a "
      + "list?")]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.upload(CLIENT, [{ name: "a.png",
      bytes: new Uint8Array([1, 2, 3]) }]);
    expect(r.ok && r.state.uploads[0]!.read).toBe(false);
    expect(rig.seen.at(-1)!.state.turns.at(-1)!.text).toMatch(
      /could not be read/);
  });
});

describe("the signing refuses what the gates did not pass", () => {
  const sign = async () => {
    const rig = await chatRig([ask("x"), () => fin]);
    const st = await ready(rig);
    const at = "2026-12-16T10:00:00.000Z";
    return { rig, st, at,
      confirmed: { ...st, status: "confirmed" as const, confirmedAt: at,
        deliverables: { ...st.deliverables!, confirmedAt: at,
          confirmedSha256: st.deliverables!.sha256 } } };
  };
  it("signs a confirmed chat that has the yes for this brief",
    async () => {
      const { confirmed, at } = await sign();
      expect(marketingSignIntake(confirmed, at).ok).toBe(true);
    });
  it("refuses a brief changed after the yes, a missing yes and a yes "
    + "of the other scenario", async () => {
    const { confirmed, at } = await sign();
    const why = (s: typeof confirmed) => {
      const r = marketingSignIntake(s, at);
      return r.ok ? "" : r.problems.join("|");
    };
    expect(why({ ...confirmed, briefVersion: confirmed.briefVersion + 1 }))
      .toMatch(/no recorded yes/);
    const { review: _r, ...none } = confirmed;
    expect(why(none)).toMatch(/no recorded yes/);
    expect(why({ ...confirmed, review: { ...confirmed.review!,
      scenario: "upgrade" } })).toMatch(/no recorded yes/);
    expect(why({ ...confirmed, review: { ...confirmed.review!,
      enough: false } })).toMatch(/no recorded yes/);
  });
  it("am-9: refuses a logo given as one joined string, a list signs",
    async () => {
      const { confirmed, at } = await sign();
      const brand = (file: string | string[]) => ({ ...confirmed,
        brandSource: { kind: "existing" as const, logo: { file, from:
          "client-upload" as const }, colours: [{ hex: "0A0A0A", from:
          "client-upload" as const }], fonts: [], tone: [],
        confirmedByClient: true } });
      const r = marketingSignIntake(brand("a.svg, b.svg"), at);
      expect(r.ok ? "" : r.problems.join("|")).toMatch(/logo-file-joined/);
      expect(marketingSignIntake(brand(["a.svg", "b.svg"]), at).ok)
        .toBe(true);
    });
  it("refuses a chat the client has not confirmed", async () => {
    const { rig } = await sign();
    expect(await rig.chat.handOver(CLIENT)).toMatchObject({ ok: false,
      code: "not-ready" });
  });
  it("drops the survey when the client says there is no site after "
    + "all", async () => {
    const rig = await chatRig([ask("Site?"), () => ({ say: "Looking.",
      floor: UPGRADE_FLOOR }), ask("I see your pages."),
    () => ({ say: "Ah, none?", floor: [{
      field: "site", value: "none" }] })]);
    await rig.chat.start(OPEN);
    const a = await rig.chat.reply(CLIENT, SITE);
    expect(a.ok && a.state.study?.read).toBe(true);
    const b = await rig.chat.reply(CLIENT, "sorry, no site");
    expect(b.ok && b.state).toMatchObject({ scenario: "new", study: null });
  });
});

describe("the brand source (LEDGER 4lu)", () => {
  it("is needed before the brief goes to the reviewer", async () => {
    const rig = await chatRig([ask("x"), () => ({ ...fin,
      brandSource: undefined }), ask("Do you have a logo?")]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "all");
    expect(r.ok && r.state.ready).toBe(false);
    expect(rig.seen[2]!.notice).toMatch(/brand is not recorded/);
    expect(rig.reviews).toHaveLength(0);
  });
  it("refuses an existing brand the client did not confirm, or with no "
    + "logo", async () => {
    const bad = { ...BRAND_OWN, confirmedByClient: false };
    const rig = await chatRig([ask("x"), () => ({ ...fin,
      brandSource: bad }), ask("Can you confirm the logo?")]);
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, "all");
    expect(rig.seen[2]!.notice).toMatch(/brandSource: existing needs/);
    expect(rig.reviews).toHaveLength(0);
  });
  it("is never none on an upgrade unless the survey found no logo",
    async () => {
      const give = UPGRADE_FLOOR;
      const rig = await chatRig([ask("Site?"), () => ({ say: "Looking.",
        floor: give, brief: BRIEF }), ask("I see your site."),
      () => ({ say: `Do you have a logo? ${READBACK}`,
        brandSource: BRAND_NONE, ...GUARD, ready: true }),
      ask("Is that your logo on the site?")]);
      await rig.chat.start(OPEN);
      await rig.chat.reply(CLIENT, SITE);
      const r = await rig.chat.reply(CLIENT, "no logo, I think");
      expect(r.ok && r.state.ready).toBe(false);
      expect(rig.seen.at(-1)!.notice ?? "").toMatch(
        /a client with a site has a logo/);
      expect(rig.reviews).toHaveLength(0);
    });
  it("is carried by the signed intake, existing or none", async () => {
    for (const b of [BRAND_NONE, BRAND_OWN]) {
      const rig = await chatRig([ask("x"), () => ({ ...fin,
        brandSource: b })]);
      await ready(rig);
      await rig.chat.confirm(CLIENT, "Confirmed");
      const h = await rig.chat.handOver(CLIENT);
      expect(h.ok && h.signed.brandSource).toMatchObject(b);
    }
  });
});

describe("the reviewer's list and the length of a turn", () => {
  it("keeps at most three blocking gaps and a later list that does "
    + "not block", async () => {
    const rig = await chatRig([ask("x"), () => fin, () => ({
      say: "One thing.", brief: BRIEF }), () => fin],
    [{ enough: false, gaps: ["a", "b", "c", "d"], later: ["e"] }, {
      enough: true, gaps: [], later: ["nice photos"] }]);
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, "all");
    const rev = rig.seen.at(-1)!.state.review!;
    expect(rev.gaps).toHaveLength(3);
    expect(rev.later).toEqual(["e"]);
    const r = await rig.chat.reply(CLIENT, "ok");
    expect(r.ok && r.state.review?.later).toEqual(["nice photos"]);
    expect(r.ok && r.state.ready).toBe(true);
  });
  it("measures sentences and questions", () => {
    expect(marketingChatTurnShape("Hello. What is your name? And your "
      + "site?")).toEqual({ sentences: 3, questions: 2 });
    expect(marketingChatTurnShape("")).toEqual({ sentences: 0,
      questions: 0 });
  });
});

describe("the site comes first (LEDGER 4lz)", () => {
  it("takes no brief item, brand or ready before `site` is recorded",
    async () => {
      const rig = await chatRig([ask("Hello"), () => ({ say: "Pages?",
        brief: BRIEF }), () => ({ say: "Ready?", brandSource: BRAND_NONE }),
      ask("Do you have a website?")]);
      await rig.chat.start(OPEN);
      const r = await rig.chat.reply(CLIENT, "I want a shop");
      expect(r.ok && r.state.brief).toEqual({});
      expect(rig.seen[2]!.notice).toMatch(/ask first whether the client has a/);
      expect(rig.seen.at(-1)!.notice).toMatch(/has a website/);
    });
  it("lets the same turn record the site and the brief, and runs no "
    + "survey before the site", async () => {
    const rig = await chatRig([ask("Do you have a website?"),
      () => ({ say: "Noted.", floor: [NEW_FLOOR[2]!], brief: BRIEF })]);
    await rig.chat.start(OPEN);
    expect((await rig.r.ports.store.get(CLIENT, "site-survey", CLIENT)).ok)
      .toBe(false);
    const r = await rig.chat.reply(CLIENT, "No website yet, a bakery");
    expect(r.ok && r.state).toMatchObject({ scenario: "new" });
    expect(r.ok && Object.keys(r.state.brief)).toEqual(
      ["The business", "Pages wanted", "Still to settle"]);
  });
  it("refuses an upgrade brand whose logo has no origin", async () => {
    const give = UPGRADE_FLOOR;
    const noOrigin = { ...BRAND_OWN, logo: { file: "logo.svg" } };
    const rig = await chatRig([ask("Site?"), () => ({ say: "Looking.",
      floor: give }), ask("I see the site."), () => ({ ...fin, floor: [],
      brandSource: noOrigin }), ask("Is the logo from you or the site?")]);
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, SITE);
    const r = await rig.chat.reply(CLIENT, "use my logo");
    expect(r.ok && r.state.ready).toBe(false);
    expect(rig.seen.at(-1)!.notice).toMatch(/brandSource: existing needs/);
  });
});

describe("the logo the survey found (LEDGER 4lx, 4lz-a)", () => {
  const home = (logos?: { address: string; hint: string }[]) =>
    ({ logos }) as never;
  it("is yes on a strong hint, no when looked and none, unknown when "
    + "not looked or only og:image", () => {
    expect(marketingLogoFound(home())).toEqual({ logoFound: "unknown" });
    expect(marketingLogoFound(home([]))).toEqual({ logoFound: "no" });
    expect(marketingLogoFound(home([{ address: "https://a/og.png",
      hint: "og-image" }]))).toEqual({ logoFound: "unknown",
      logoUrl: "https://a/og.png" });
    expect(marketingLogoFound(home([{ address: "https://a/og.png",
      hint: "og-image" }, { address: "https://a/logo.svg",
      hint: "header-image" }]))).toEqual({ logoFound: "yes",
      logoUrl: "https://a/logo.svg" });
  });
  it("prefers a logo in the header to the site's icon, whatever the "
    + "order", () => {
    expect(marketingLogoFound(home([{ address: "https://a/fav.png",
      hint: "icon" }, { address: "https://a/logo.svg",
      hint: "header-image" }]))).toEqual({ logoFound: "yes",
      logoUrl: "https://a/logo.svg" });
  });
  const give = UPGRADE_FLOOR;
  it("is in the study with its address, and a finding for the agent",
    async () => {
      const rig = await chatRig([ask("Site?"), () => ({ say: "Looking.",
        floor: give }), ask("I see your logo.")], [YES], { logos: {
        logos: [{ address: `${SITE}logo.svg`, hint: "header-image" }] } });
      await rig.chat.start(OPEN);
      const r = await rig.chat.reply(CLIENT, SITE);
      expect(r.ok && r.state.study).toMatchObject({ logoFound: "yes",
        logoUrl: `${SITE}logo.svg` });
      expect(rig.seen.at(-1)!.siteFacts.find((f) => f.id === "logo")!.fact)
        .toMatch(/logo.svg/);
    });
  it("lets an upgrade have brand none only when the survey looked and "
    + "found no logo AND the client said so in the chat", async () => {
    const run = async (logos: { address: string; hint: "icon" }[],
      noLogo: boolean) => {
      const rig = await chatRig([ask("Site?"), () => ({ say: "Looking.",
        floor: give, brief: BRIEF }), ask("I see."), () => ({ ...fin,
        floor: [], brandSource: BRAND_NONE, noLogo }),
      ask("Is that your logo?")], [YES], { logos: { logos } });
      await rig.chat.start(OPEN);
      await rig.chat.reply(CLIENT, SITE);
      const r = await rig.chat.reply(CLIENT, "I have no logo");
      return r.ok && r.state.ready;
    };
    expect(await run([], true)).toBe(true);
    expect(await run([], false)).toBe(false);
    expect(await run([{ address: `${SITE}fav.png`, hint: "icon" }], true))
      .toBe(false);
  });
});

const pack = (f: string) => readFileSync(new URL(
  `../../../../../skills/client-onboarding/library/discovery/${f}.md`,
  import.meta.url), "utf8");

describe("two scenarios, two sets of questions (LEDGER 4ls)", () => {
  it("the code asks different things of an upgrade and a new site",
    async () => {
      const rig = await chatRig([ask("x"), () => fin]);
      const st = await ready(rig);
      const asUpgrade = { ...st, scenario: "upgrade" as const,
        floor: { ...st.floor, site: { value: SITE,
          at: st.floor["site"]!.at } } };
      expect(marketingChatProblems(st, true)).toEqual([]);
      expect(marketingChatProblems(asUpgrade, true).join())
        .toMatch(/an upgrade needs the survey/);
      expect(rig.reviews[0]).toMatchObject({ scenario: "new" });
    });
  it("the two discovery guides differ, each on its own ground", () => {
    const up = pack("upgrade");
    const nu = pack("new-site");
    expect(up).not.toEqual(nu);
    expect(up).toMatch(/survey/i);
    expect(nu).not.toMatch(/upload the original logo file/);
    expect(nu).toMatch(/domain/i);
    expect(nu).toMatch(/photo/i);
    expect(up).toMatch(/current site/i);
  });
});

describe("an upgrade asks for the original logo file (4lz-a)", () => {
  it("the guide asks for the file and records where the logo came from",
    () => {
      const up = pack("upgrade");
      expect(up).toMatch(/upload the original logo file/);
      expect(up).toMatch(/`client-upload`/);
      expect(up).toMatch(/`current-site`/);
    });
  it("the signed brand says whether the logo is the client's file or "
    + "the copy from the site", async () => {
    const give = UPGRADE_FLOOR;
    const own = (from: "client-upload" | "current-site") => ({
      ...BRAND_OWN, logo: { file: "logo.svg", from } });
    for (const from of ["client-upload", "current-site"] as const) {
      const rig = await chatRig([ask("Site?"), () => ({ say: "Looking.",
        floor: give, brief: BRIEF }), ask("I see the site."),
      () => ({ ...fin, floor: [], brandSource: own(from) }),
      ask("Is that your logo?")], [YES]);
      await rig.chat.start(OPEN);
      await rig.chat.reply(CLIENT, SITE);
      const r = await rig.chat.reply(CLIENT, "use my logo");
      expect(r.ok && r.state.brandSource).toMatchObject({ kind: "existing",
        logo: { from } });
    }
  });
});
