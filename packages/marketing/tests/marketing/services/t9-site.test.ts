import { describe, expect, it } from "vitest";
import { MARKETING_SITE_LIMITS } from "@payroll/contract";
import { said, storeDoc } from "./m2a-kit";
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
      expect(o.left).toBe(MARKETING_SITE_LIMITS.perTask - 1);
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
  it("keeps what fits of a large page, with a note of what was cut",
    async () => {
      const { host } = await rig({ site: { tooMany: true } });
      const a = ask(await host.call("site_look", LOOK));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.facts.headings).toEqual({ measured: false,
        why: "too large to keep whole: cut" });
      expect(a.output.facts.page.value.title).toBe("Sunrise Bakery");
      expect(a.output.pictures).toHaveLength(1);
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
  it("allows the contract's looks, and no more", async () => {
    const { host } = await rig();
    for (let i = 0; i < MARKETING_SITE_LIMITS.perTask; i++) {
      expect(ask(await host.call("site_look", LOOK)).ok).toBe(true);
    }
    expect(said(ask(await host.call("site_look", LOOK))))
      .toMatch(/^over-quota/);
  });
});

describe("site_look: a rival's own website", () => {
  const SIGN = { signOff: { by: "account-manager", date: "2026-12-06" } };
  const RIVAL = { address: "https://rayyan.example/pricing", view: "desktop" };
  const rival = (name: string, website: string) => (b: any) => {
    const { website: _w, ...row } = b.competitors.set[0];
    b.competitors.set[0] = { ...row, name, ...(website ? { website } : {}) };
    return b;
  };
  async function withDossier(status: string, name = "Rayyan",
    site = "https://rayyan.example", o: T9Options = {}) {
    const r = await t9Rig(o);
    await seed(r);
    await storeDoc(r, "research-dossier", 1, status,
      status === "signed-off" ? SIGN : {}, undefined, false,
      rival(name, site));
    const { host } = await r.run("seo-specialist", "client-brief", null);
    return { r, host };
  }

  it("is looked at when a signed dossier names it with its website",
    async () => {
      const { r, host } = await withDossier("signed-off");
      const a = ask(await host.call("site_look", RIVAL));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.whose).toBe("Rayyan");
      expect((r.site.log[0]!.request as any).allowed)
        .toEqual(["rayyan.example", "www.rayyan.example"]);
      const l: any = await r.ports.store.list("demo-bakery", "site-look");
      expect(l.records[0].record.whose).toBe("Rayyan");
    });
  it("is refused from a dossier that is not signed", async () => {
    for (const s of ["draft", "in-review"]) {
      const { r, host } = await withDossier(s);
      expect(said(ask(await host.call("site_look", RIVAL))))
        .toMatch(/^site-refused/);
      expect(r.site.log).toEqual([]);
    }
  });
  it("is refused when the row has no website, or one that is no page",
    async () => {
      for (const site of ["",
        "https://instagram.com/rayyan"]) {
        const { host } = await withDossier("signed-off", "Rayyan", site);
        const a = ask(await host.call("site_look", RIVAL));
        expect(a.ok, String(site)).toBe(false);
      }
    });
  it("never opens a rival's social page, and says why", async () => {
    const { host } = await withDossier("signed-off");
    const a = ask(await host.call("site_look", { view: "desktop",
      address: "https://www.instagram.com/rayyan" }));
    expect(said(a)).toMatch(/^site-refused: a social platform/);
  });
  it("is refused for other pages of other hosts", async () => {
    const { host } = await withDossier("signed-off");
    for (const address of ["https://rayyan.example.evil.example/",
      "https://sub.rayyan.example/", "https://other.example/"]) {
      expect(ask(await host.call("site_look", { address,
        view: "desktop" })).ok).toBe(false);
    }
  });
  it("is read from a signed competitor watch, and dropped by a later one",
    async () => {
      const r = await t9Rig();
      await seed(r);
      const row = (status: string) => (b: any) => {
        b.setWatched.rivals[0] = { rival: "Rayyan", status,
          reason: "r", website: "https://rayyan.example" }; return b; };
      await storeDoc(r, "competitor-watch", 1, "signed-off", SIGN, undefined,
        false, row("kept"));
      const { host } = await r.run("seo-specialist", "client-brief", null);
      expect(ask(await host.call("site_look", RIVAL)).ok).toBe(true);
      await storeDoc(r, "competitor-watch", 2, "signed-off", SIGN, undefined,
        false, row("dropped"));
      expect(ask(await host.call("site_look", RIVAL)).ok).toBe(false);
    });
  it("is counted apart: rivals have their own, smaller limit",
    async () => {
      const { host } = await withDossier("signed-off", "Rayyan",
        undefined, { rivalLooks: 2 });
      void host;
      const r = await t9Rig({ rivalLooks: 2 });
      await seed(r);
      await storeDoc(r, "research-dossier", 1, "signed-off", SIGN,
        undefined, false, rival("Rayyan", "https://rayyan.example"));
      const h = (await r.run("seo-specialist", "client-brief", null)).host;
      expect(ask(await h.call("site_look", RIVAL)).output.left).toBe(1);
      expect(ask(await h.call("site_look", RIVAL)).ok).toBe(true);
      expect(said(ask(await h.call("site_look", RIVAL))))
        .toMatch(/^over-quota: this task has made 2 of 2 looks at rivals/);
      const own = ask(await h.call("site_look", LOOK));
      expect(own.ok).toBe(true);
      expect(own.output.left).toBe(MARKETING_SITE_LIMITS.perTask - 1);
      expect(own.output.whose).toBe("client");
    });
});
