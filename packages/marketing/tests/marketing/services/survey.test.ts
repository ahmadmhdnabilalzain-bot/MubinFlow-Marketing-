// The survey of a made-up site of thirty pages in two languages with
// the footer links of four profiles (LEDGER 4bl): every page is read,
// the accounts are found and kept, each profile's public page is kept
// as the platform shows it, and the tool gives the same to any agent.
import { describe, expect, it } from "vitest";
import {
  marketingAccountsConfirm, marketingSiteSurvey,
} from "../../../src/marketing";
import { ask, t9Rig } from "./t9-kit";
import {
  ORIGIN, PROFILES, worldAnswers, worldPages,
} from "../site-world";

const C = "demo-bakery";

async function rig(pages = worldPages(), bound?: number) {
  const r = await t9Rig({ site: { world: worldAnswers(pages) } });
  const w = await r.ports.store.create(C, "intake", { client: C, files: [],
    website: `${ORIGIN}/`, socialLinks: [], notesData: "",
    submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const s = await marketingSiteSurvey(r.ports, C,
    bound === undefined ? {} : { pages: bound });
  return { r, s };
}

describe("the survey of a whole site", () => {
  it("reads every page of the map and lists them by kind", async () => {
    const { s } = await rig();
    expect(s.ok, (s as { message?: string }).message).toBe(true);
    if (!s.ok) return;
    expect(s.survey).toMatchObject({ source: "map", total: 30, read: 30,
      languages: ["ar", "en"] });
    const of = Object.fromEntries(s.survey.byKind.map((k) =>
      [k.kind, [k.read, k.of]]));
    expect(of).toEqual({ home: [2, 2], service: [18, 18], about: [2, 2],
      contact: [2, 2], guide: [4, 4], legal: [2, 2] });
  });

  it("finds the four accounts in the footer, with the page", async () => {
    const { r, s } = await rig();
    expect(s.ok && s.accounts.linked).toBe(4);
    const l = await r.ports.store.list(C, "linked-account");
    const a = l.ok ? l.records.map((x) => x.record) : [];
    expect(a.map((x) => x.platform).sort()).toEqual(["facebook",
      "instagram", "linkedin", "tiktok"]);
    expect(a.every((x) => x.place === "footer"
      && x.standing === "linked-from-the-site"
      && x.foundOn.startsWith(ORIGIN))).toBe(true);
    expect(a.map((x) => x.address)).toContain(PROFILES.facebook);
  });

  it("keeps what each public profile shows, or says it shows none",
    async () => {
      const { r } = await rig();
      const p = await r.ports.store.list(C, "profile-reading");
      const by = Object.fromEntries((p.ok ? p.records : []).map((x) =>
        [x.record.platform, x.record]));
      expect(Object.keys(by).sort()).toEqual(["facebook", "instagram",
        "linkedin", "tiktok"]);
      expect(by["instagram"]).toMatchObject({ visible: true,
        basis: "observed", name: "Dune Bakery",
        counts: [{ what: "followers", value: 12500 },
          { what: "following", value: 310 },
          { what: "posts", value: 842 }],
        linkInBio: "https://order.dune-bakery.example/" });
      expect(by["instagram"]!.latest.map((x: any) => x.kind))
        .toEqual(["post", "short-film"]);
      expect(by["instagram"]!.day).toBe("2026-12-06");
      for (const k of ["facebook", "tiktok"]) {
        expect(by[k]).toMatchObject({ visible: false,
          note: "not visible without an account" });
      }
      expect(by["linkedin"]!.visible).toBe(true);
    });

  it("cuts at the bound and says how many were read of how many",
    async () => {
      const { s } = await rig(worldPages(), 12);
      expect(s.ok && s.survey).toMatchObject({ total: 30, read: 12,
        bound: 12 });
      const of = s.ok ? s.survey.byKind : [];
      // The homes and the services are read before the guides.
      expect(of.find((k) => k.kind === "home")).toEqual(
        { kind: "home", of: 2, read: 2 });
      expect(of.find((k) => k.kind === "legal")!.read).toBe(0);
    });

  it("follows the home page's links where the site has no map",
    async () => {
      const { r } = await rig();
      const bare = { ...worldAnswers(), text: () => ({ text: "",
        status: 404 }) };
      const r2 = await t9Rig({ site: { world: bare } });
      await r2.ports.store.create(C, "intake", { client: C, files: [],
        website: `${ORIGIN}/`, socialLinks: [], notesData: "",
        submittedAt: "2026-12-06T09:00:00Z" });
      const s = await marketingSiteSurvey(r2.ports, C);
      expect(s.ok && s.survey.source).toBe("links");
      // The English pages the home page links; nothing links the
      // privacy page or the Arabic site.
      expect(s.ok && s.survey).toMatchObject({ read: 14, total: 14 });
      expect(r).toBeDefined();
    });
});

describe("site_survey: what the agents are given", () => {
  it("answers the coverage, the pages and the accounts to any agent",
    async () => {
      const { r } = await rig();
      const { host } = await r.run("web-developer", "assessment-website", null);
      const c = ask(await host.call("site_survey", { part: "coverage" }));
      expect(c.ok, c.message).toBe(true);
      expect(c.output.coverage).toMatchObject({ total: 30, read: 30 });
      const pg = ask(await host.call("site_survey", { part: "pages",
        kind: "service", language: "ar" }));
      expect(pg.output.pages).toHaveLength(9);
      const ac = ask(await host.call("site_survey", { part: "accounts" }));
      expect(ac.output.accounts).toHaveLength(4);
      const pl = ask(await host.call("site_survey", { part: "plan" }));
      // 1 home + 9 services + about + contact + 2 guides, in 2 languages
      expect(pl.output.plan).toHaveLength(28);
    });

  it("gives a reading and a profile by address", async () => {
    const { r } = await rig();
    const { host } = await r.run("web-developer", "assessment-website", null);
    const rd = ask(await host.call("site_survey", { part: "reading",
      address: `${ORIGIN}/services/s3` }));
    expect(rd.output.reading.headings[0].text).toBe("service /services/s3");
    const pr = ask(await host.call("site_survey", { part: "profile",
      address: PROFILES.instagram }));
    expect(pr.output.profile.visible).toBe(true);
  });
});

describe("the client confirms what the site links", () => {
  it("shows the linked profiles on the set-up screen, found on the "
    + "site, and records what the client kept and what it set aside",
  async () => {
    const { r } = await rig();
    const i = await r.ports.store.get(C, "intake", C);
    const links = i.ok ? i.record.socialLinks : [];
    expect(links.map((l: any) => [l.platform, l.source]).sort())
      .toEqual([["facebook", "site"], ["instagram", "site"],
        ["linkedin", "site"], ["tiktok", "site"]]);
    await marketingAccountsConfirm(r.ports, C, [
      { platform: "instagram", url: PROFILES.instagram },
      { platform: "tiktok", url: PROFILES.tiktok }]);
    const l = await r.ports.store.list(C, "linked-account");
    const by = Object.fromEntries((l.ok ? l.records : []).map((x) =>
      [x.record.platform, x.record.standing]));
    expect(by).toEqual({ instagram: "confirmed", tiktok: "confirmed",
      facebook: "set-aside", linkedin: "set-aside" });
    // a second survey leaves what the client decided
    const again = await marketingSiteSurvey(r.ports, C);
    expect(again.ok).toBe(true);
    const k = await r.ports.store.list(C, "linked-account");
    expect((k.ok ? k.records : []).find((x) =>
      x.record.platform === "facebook")!.record.standing)
      .toBe("set-aside");
    const j = await r.ports.store.get(C, "intake", C);
    expect((j.ok ? j.record.socialLinks : []).map((x: any) => x.platform)
      .sort()).toEqual(["facebook", "instagram", "linkedin", "tiktok"]);
  });
});
