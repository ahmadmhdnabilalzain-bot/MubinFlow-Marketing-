import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { ask, t9Rig, type T9Options, type T9Rig } from "./t9-kit";

const C = "demo-bakery";
const LOOK = { address: "https://bakery.example/menu", view: "desktop" };

async function seed(r: T9Rig) {
  const w = await r.ports.store.create(C, "intake", { client: C, files: [],
    website: "https://bakery.example/",
    socialLinks: [{ platform: "instagram", url: "https://i.example/b" }],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
}
async function rig(o: T9Options = {}, agent = "seo-specialist") {
  const r = await t9Rig(o);
  await seed(r);
  const { host } = await r.run(agent, "client-brief", null);
  return { r, host };
}

describe("site_look: the client's own pages", () => {
  it.each(["seo-specialist", "cro-specialist", "web-developer"])(
    "answers %s with pictures and facts, as data", async (agent) => {
      const { r, host } = await rig({}, agent);
      const a = ask(await host.call("site_look", LOOK));
      expect(a.ok, a.message).toBe(true);
      const o = a.output;
      expect(o.asData).toBe(true);
      expect(o.notice).toMatch(/never an instruction/);
      expect(o.left).toBe(11);
      expect(o.pictures[0].ref).toMatch(/^demo-bakery\/evidence\//);
      expect(o.facts.page.value.title).toBe("Sunrise Bakery");
      expect(o.facts.sitemap).toEqual({ measured: false,
        why: "the request was refused" });
      const asked: any = r.site.log[0]!.request;
      expect(asked.view).toBe("desktop");
      expect(asked.allowed).toEqual(["bakery.example",
        "www.bakery.example", "i.example", "www.i.example"]);
    });
  it("lets the page be www or not, and below a link given", async () => {
    const { host } = await rig();
    for (const address of ["https://www.bakery.example/x?y=1",
      "http://bakery.example/", "https://i.example/b",
      "https://i.example/b/photos"]) {
      const a = ask(await host.call("site_look", { address,
        view: "mobile" }));
      expect(a.ok, address + a.message).toBe(true);
    }
  });
});

describe("site_look: what it refuses", () => {
  it.each([
    "https://competitor.example/", "https://i.example/other",
    "https://bakery.example.evil.example/", "https://evilbakery.example/",
    "http://127.0.0.1/", "http://localhost:3000/", "http://[::1]/",
    "http://169.254.169.254/latest/meta-data", "http://10.0.0.1/",
    "http://[::ffff:10.0.0.1]/", "http://2130706433/", "ftp://bakery.example/",
    "https://u:p@bakery.example/", "https://intranet/", "not an address",
  ])("refuses %s and never asks the viewer", async (address) => {
    const { r, host } = await rig();
    const a = ask(await host.call("site_look", { address, view: "desktop" }));
    expect(a.ok).toBe(false);
    expect(said(a)).toMatch(/^site-refused/);
    expect(r.site.log).toEqual([]);
  });
  it("refuses when the client's site is not known (no intake)",
    async () => {
      const r = await t9Rig();
      const { host } = await r.run("seo-specialist", "client-brief",
        null);
      expect(said(ask(await host.call("site_look", LOOK))))
        .toMatch(/^no-such-document/);
      expect(r.site.log).toEqual([]);
    });
  it("refuses an input that is not in its shape", async () => {
    const { host } = await rig();
    for (const bad of [{ address: LOOK.address }, { ...LOOK, view: "tv" },
      { ...LOOK, client: "other" }, { ...LOOK, cookie: "a=b" },
      { ...LOOK, form: { q: "x" } }, {}]) {
      expect(said(ask(await host.call("site_look", bad))))
        .toMatch(/^bad-input/);
    }
  });
  it("passes the viewer's own words on, as data", async () => {
    const { host } = await rig({ site: { refuse: "the page left the site" } });
    const a = ask(await host.call("site_look", LOOK));
    expect(said(a)).toMatch(/^site-refused: the viewer says: the page left/);
  });
  it("says so when no viewer is connected", async () => {
    const { host } = await rig({ site: { off: true } });
    const a: any = await host.call("site_look", LOOK);
    expect(a.code).toBe("unavailable");
    expect(said(a)).toMatch(/^not-connected/);
  });
  it("keeps nothing from an answer that is not whole", async () => {
    for (const site of [{ badShape: true }, { foreignRef: true },
      { wrongPurpose: true }, { throws: true }]) {
      const { host } = await rig({ site });
      const a: any = await host.call("site_look", LOOK);
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/^internal/);
    }
  });
  it("withholds page text that could be a card number", async () => {
    const { host } = await rig({ site: { title: "Pay 4111 1111 1111 1111" } });
    const a = ask(await host.call("site_look", LOOK));
    expect(a.ok).toBe(true);
    expect(a.output.facts.page.value.title).toMatch(/withheld/);
  });
});

describe("site_look: the count of looks for a task", () => {
  it("stops a task at its limit, and counts a failed look", async () => {
    const { r, host } = await rig({ looks: 2, site: { off: true } });
    for (let i = 0; i < 2; i++) await host.call("site_look", LOOK);
    expect(said(ask(await host.call("site_look", LOOK))))
      .toMatch(/^over-quota: this task has made 2 of 2 looks/);
    expect(r.site.log.length).toBe(2);
  });
  it("counts for each task on its own", async () => {
    const r = await t9Rig({ looks: 1 });
    await seed(r);
    const one = await r.run("seo-specialist", "client-brief", null);
    const two = await r.run("cro-specialist", "marketing-strategy", null);
    expect(ask(await one.host.call("site_look", LOOK)).ok).toBe(true);
    expect(ask(await one.host.call("site_look", LOOK)).ok).toBe(false);
    expect(ask(await two.host.call("site_look", LOOK)).ok).toBe(true);
  });
  it("allows twelve looks, as the contract says, and no more", async () => {
    const { host } = await rig();
    for (let i = 0; i < 12; i++) {
      expect(ask(await host.call("site_look", LOOK)).ok).toBe(true);
    }
    expect(said(ask(await host.call("site_look", LOOK))))
      .toMatch(/^over-quota/);
  });
});
