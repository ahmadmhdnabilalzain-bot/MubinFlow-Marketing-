// The owner's corrections, part C, proved with no model (LEDGER 4bl):
// the made-up site of thirty pages in two languages with the footer
// links of four profiles. Every page is read; the named pages are looked
// at; four accounts are recorded and their public pages kept; the
// assessments carry the host's counts; a dossier with three leaders is
// refused and one with five passes.
import { describe, expect, it } from "vitest";
import { marketingSiteSurvey } from "../../../src/marketing";
import { said, storeDoc, submission } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";
import { ORIGIN, PROFILES, worldAnswers } from "../site-world";

const C = "demo-bakery";
const RIVAL = { address: "https://rayyan.example/", view: "desktop" };

async function rig() {
  const r = await t9Rig({ site: { world: worldAnswers() } });
  await r.ports.store.create(C, "intake", { client: C, files: [],
    website: `${ORIGIN}/`, socialLinks: [], notesData: "",
    submittedAt: "2026-12-06T09:00:00Z" });
  const s = await marketingSiteSurvey(r.ports, C);
  if (!s.ok) throw new Error(s.message);
  return { r, survey: s.survey };
}

/** The assessment of a discipline, with the host's own coverage. */
function assessment(id: string, survey: { byKind: object[] },
  edit: (b: any) => void = () => undefined) {
  const s = submission(id, 1, "draft");
  const b = s.document.body as any;
  b.coverage = survey.byKind;
  edit(b);
  return s;
}

describe("the seven assessments carry the host's counts", () => {
  it("returns an assessment with no coverage or a count that is not "
    + "the host's, and takes the host's", async () => {
    const { r, survey } = await rig();
    const { host } = await r.run("copywriter", "assessment-copy", null);
    const bare = submission("assessment-copy", 1, "draft");
    delete (bare.document.body as any).coverage;
    expect(said(ask(await host.call("artifact_submit", bare))))
      .toMatch(/^not-ready: state `coverage`: read N of M pages/);
    const fewer = assessment("assessment-copy", survey, (b) => {
      b.coverage = b.coverage.map((c: any) => c.kind === "service"
        ? { ...c, read: 3 } : c);
    });
    expect(said(ask(await host.call("artifact_submit", fewer))))
      .toMatch(/coverage of service pages is "read 18 of 18" by the host/);
    const claimed = assessment("assessment-copy", survey, (b) => {
      b.coverage = b.coverage.map((c: any) => c.kind === "service"
        ? { ...c, of: 40 } : c);
    });
    expect(said(ask(await host.call("artifact_submit", claimed))))
      .toMatch(/coverage of service pages is "read 18 of 18"/);
    const ok = ask(await host.call("artifact_submit",
      assessment("assessment-copy", survey)));
    expect(ok.ok, ok.message).toBe(true);
  });

  it("states read N of M by kind, as the host counted", async () => {
    const { survey } = await rig();
    expect(survey.byKind).toEqual([
      { kind: "home", of: 2, read: 2 }, { kind: "service", of: 18,
        read: 18 }, { kind: "about", of: 2, read: 2 },
      { kind: "contact", of: 2, read: 2 }, { kind: "guide", of: 4,
        read: 4 }, { kind: "legal", of: 2, read: 2 }]);
  });
});

describe("the accounts of the site", () => {
  const SAYS = "The client gave no social account: none is known.";

  it("refuses an assessment that says no account is known while the "
    + "site links four", async () => {
    const { r, survey } = await rig();
    const { host } = await r.run("social-media-manager",
      "assessment-social", null);
    const a = assessment("assessment-social", survey, (b) => {
      b.findings[0].finding = SAYS;
    });
    const no = said(ask(await host.call("artifact_submit", a)));
    expect(no).toMatch(/^not-ready: the client's own site links 4 profile/);
    expect(no).toMatch(/do not write that no account is known/);
  });

  it("refuses a social assessment that leaves a linked profile out, "
    + "and takes one that covers all four", async () => {
    const { r, survey } = await rig();
    const { host } = await r.run("social-media-manager",
      "assessment-social", null);
    const out = said(ask(await host.call("artifact_submit",
      assessment("assessment-social", survey))));
    expect(out).toMatch(/leaves out the profile https:\/\/www\./);
    const all = assessment("assessment-social", survey, (b) => {
      for (const a of Object.values(PROFILES)) {
        b.looked.push({ what: `Profile ${a}`, where: a, how: "read",
          when: "2026-12-06" });
      }
    });
    const ok = ask(await host.call("artifact_submit", all));
    expect(ok.ok, ok.message).toBe(true);
  });

  it("refuses a brief that says no account is known", async () => {
    const { r } = await rig();
    const { host } = await r.run("client-onboarding", "client-brief", null);
    const b = submission("client-brief", 1, "draft");
    (b.document.body as any).snapshot.tradeName = SAYS;
    expect(said(ask(await host.call("artifact_submit", b))))
      .toMatch(/^not-ready: the client's own site links 4 profile/);
  });

  it("lets the viewer open a profile the site links, and no other",
    async () => {
      const { r } = await rig();
      const { host } = await r.run("social-media-manager",
        "assessment-social", null);
      const seen = async (address: string) => ask(await host.call(
        "site_look", { address, view: "mobile" }));
      expect(await seen(PROFILES.instagram)).toMatchObject({ ok: true });
      expect(said(await seen("https://www.instagram.com/other.account/")))
        .toMatch(/^site-refused/);
    });
});

describe("five leaders, always", () => {
  const found = (n: number) => Array.from({ length: n }, (_, i) => ({
    name: `Leader ${i + 1}`, foundBy: "web",
    siteShows: "Its own pages list its services and prices" }));
  const trail = (n: number) => Array.from({ length: n }, (_, i) => ({
    name: `Business ${i + 1}`, step: "city", status: i < 3 ? "confirmed"
      : "set-aside", why: "Not of the client's field and grade" }));
  const dossier = (n: number, t?: number) => {
    const s = submission("research-dossier", 1, "for-review");
    const L = (s.document.body as any).competitors.leaders;
    L.found = found(n);
    if (t !== undefined) L.trail = trail(t);
    return s;
  };

  it("refuses three leaders, and takes five", async () => {
    const { r } = await rig();
    const { host } = await r.run("marketing-strategist",
      "research-dossier", null);
    const three = said(ask(await host.call("artifact_submit",
      dossier(3))));
    expect(three).toMatch(/^not-ready: 3 leaders are named: name five/);
    expect(three).toMatch(/at least 12 businesses considered/);
    const five = ask(await host.call("artifact_submit", dossier(5)));
    expect(five.ok, five.message).toBe(true);
  });

  it("takes fewer than five only with a trail of twelve", async () => {
    const { r } = await rig();
    const { host } = await r.run("marketing-strategist",
      "research-dossier", null);
    expect(said(ask(await host.call("artifact_submit", dossier(3, 11)))))
      .toMatch(/\(11 given\)/);
    const ok = ask(await host.call("artifact_submit", dossier(3, 12)));
    expect(ok.ok, ok.message).toBe(true);
  });

  it("refuses a win plan of fewer than five unless the dossier's trail "
    + "shows twelve", async () => {
    const { r } = await rig();
    const { host } = await r.run("marketing-strategist", "win-plan", null);
    const plan = (n: number) => {
      const s = submission("win-plan", 1, "draft");
      (s.document.body as any).field.leaders = n;
      return s;
    };
    expect(said(ask(await host.call("artifact_submit", plan(3)))))
      .toMatch(/^not-ready: the win plan studies 3 leaders/);
    const sign = { signOff: { by: "account-manager",
      date: "2026-12-06" } };
    await storeDoc(r, "research-dossier", 1, "signed-off", sign,
      undefined, false, (b: any) => {
        b.competitors.leaders.trail = trail(12);
        return b;
      });
    const ok = ask(await host.call("artifact_submit", plan(3)));
    expect(ok.ok, ok.message).toBe(true);
  });

  it("lets the strategist look at the rivals of its own draft dossier, "
    + "and nobody else", async () => {
    const { r } = await rig();
    await storeDoc(r, "research-dossier", 1, "draft", {}, undefined,
      false, (b: any) => {
        b.competitors.set[0] = { ...b.competitors.set[0],
          name: "Rayyan", website: "https://rayyan.example" };
        return b;
      });
    const s = (await r.run("marketing-strategist", "research-dossier",
      null)).host;
    expect(ask(await s.call("site_look", RIVAL))).toMatchObject(
      { ok: true });
    const c = (await r.run("copywriter", "assessment-copy", null)).host;
    expect(said(ask(await c.call("site_look", RIVAL))))
      .toMatch(/^site-refused/);
  });

  it("refuses a leader's pages said to be looked at that were not",
    async () => {
      const { r } = await rig();
      const { host } = await r.run("marketing-strategist",
        "research-dossier", null);
      const s = dossier(5);
      (s.document.body as any).competitors.leaders.found[0].looked =
        ["https://rayyan.example/"];
      expect(said(ask(await host.call("artifact_submit", s))))
        .toMatch(/no look of it is kept/);
    });
});
