import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import type {
  MarketingWebTools,
} from "../../../src/marketing/services/toolhost-web-types";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]);

function fakeWeb(log: string[], o: { robots?: boolean; wall?: boolean;
  links?: string[]; glanceWall?: boolean } = {}): MarketingWebTools {
  const page = (url: string, md: string) => ({ url, finalUrl: url,
    status: 200, title: "Page", byline: null, published: null, lang: "en",
    markdown: md, links: (o.links ?? []).map((href) => ({ href,
      text: "link" })), images: [], meta: {}, rendered: false,
    fetchedAt: "2026-12-11T00:00:00Z",
    notes: o.wall ? ["sign-in wall: the page answered 403"] : [] });
  return {
    glance: async (u, c) => {
      log.push(`glance ${u}`);
      const out = c.out as string;
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, "glance.png"), PNG);
      return { ok: true, glance: { notice: "n", note: "one look, not "
        + "insights", url: u, finalUrl: u, status: 200, capturedAt: "t",
      out, signInWall: o.glanceWall === true,
      wallWhy: o.glanceWall ? "the page shows a sign-in form" : null,
      closed: null, title: "Sand Cafe", lang: "en", text: "12.4K "
        + "followers", textCut: false, picture: "glance.png",
      files: ["glance.png"] } };
    },
    read: async (u) => {
      log.push(`read ${u}`);
      if (o.robots) throw new Error("robots.txt disallows this page");
      return page(u, "x".repeat(20_000));
    },
    map: async (u) => { log.push(`map ${u}`);
      return { url: u, urls: [`${u}a`], notes: [] }; },
    crawl: async (u, c) => { log.push(`crawl ${u} ${c.limit}`);
      return { url: u, pages: [page(u, "y".repeat(9000)),
        page(`${u}b`, "z".repeat(9000))], skipped: [], notes: [] }; },
    capture: async (u, c) => {
      log.push(`capture ${u} video=${c.video === true}`);
      const out = c.out as string;
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, "desktop-full.png"), PNG);
      writeFileSync(join(out, "manifest.json"), "{}");
      return { ok: true, manifest: { notice: "n", url: u, finalUrl: u,
        status: 200, capturedAt: "t", out, brand: { accent: "#7b2fbf" },
        structure: {}, assets: [], video: null, description: null,
        notes: [], files: ["desktop-full.png", "manifest.json"],
        views: [{ size: "desktop", pictures: { full: "desktop-full.png",
          first: "desktop-first.png" } }] } as never };
    },
  };
}

async function rig(agent: string, web: MarketingWebTools,
  more: { webReads?: number; webCaptures?: number } = {}) {
  const r = await m2aRig();
  const w = await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
    files: [], website: "https://bakery.example/", socialLinks: [],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, { web, ...more });
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent } as MarketingStep;
  const now = await r.ports.clock.now();
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, todo: marketingTodoOf(step),
    builtFrom: [], period: PERIOD, state: "running" as const,
    createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const host = tools.forRun({ client: CLIENT, agent: agent as never, task,
    step });
  return { r, host, audits: () => r.ports.audit };
}

describe("web_read", () => {
  it("answers every role, as data, in parts to the last word", async () => {
    for (const agent of ["copywriter", "seo-specialist", "account-manager"]) {
      const log: string[] = [];
      const { host } = await rig(agent, fakeWeb(log));
      const read = async (more: object) => ask(await host.call("web_read", {
        mode: "read", address: "https://news.example/story", ...more }));
      const a = await read({});
      expect(a.ok, a.message).toBe(true);
      expect([a.output.asData, a.output.status, a.output.part])
        .toEqual([true, "read", 1]);
      expect(a.output.parts).toBeGreaterThan(1);
      const got = [a.output.text as string];
      for (let part = 2; part <= a.output.parts; part += 1) {
        got.push((await read({ part })).output.text);
      }
      expect(got.every((t) => t.length <= 12_000)).toBe(true);
      // the page was fetched once: later parts come from the kept copy
      expect(log).toEqual(["read https://news.example/story"]);
      const whole = await fakeWeb([]).read("https://news.example/story", {});
      expect(got.join("")).toBe(whole.markdown);
      expect((await read({ part: 99 })).ok).toBe(false);
    }
  });
  it("maps, and crawls at most ten pages with the text shared", async () => {
    const log: string[] = [];
    const { host } = await rig("copywriter", fakeWeb(log));
    const m = ask(await host.call("web_read", { mode: "map",
      address: "https://news.example/" }));
    expect(m.output.urls).toEqual(["https://news.example/a"]);
    const c = ask(await host.call("web_read", { mode: "crawl",
      address: "https://news.example/", limit: 40 }));
    expect(log[1]).toBe("crawl https://news.example/ 10");
    expect(c.output.pages.map((p: any) => p.text.length))
      .toEqual([6000, 6000]);
  });
  it("answers a private address, a robots refusal and a wall as "
    + "answers, not errors", async () => {
    const log: string[] = [];
    const a = await rig("copywriter", fakeWeb(log, { robots: true }));
    const p = ask(await a.host.call("web_read", { mode: "read",
      address: "http://127.0.0.1/" }));
    expect(p.ok).toBe(true);
    expect(p.output.status).toBe("refused");
    expect(log).toEqual([]);
    const b = ask(await a.host.call("web_read", { mode: "read",
      address: "https://news.example/x" }));
    expect(b.ok).toBe(true);
    expect(b.output.status).toBe("robots");
    const w = await rig("copywriter", fakeWeb([], { wall: true }));
    const c = ask(await w.host.call("web_read", { mode: "read",
      address: "https://news.example/x" }));
    expect(c.output.status).toBe("walled");
  });
  it("counts each call against the task, failed ones too", async () => {
    const { host, r } = await rig("copywriter", fakeWeb([]),
      { webReads: 2 });
    const go = () => host.call("web_read", { mode: "read",
      address: "https://news.example/x" });
    expect(ask(await go()).ok).toBe(true);
    expect(ask(await go()).ok).toBe(true);
    const third = ask(await go());
    expect(third.ok).toBe(false);
    expect(third.message).toMatch(/^over-quota: this task has made 2 of 2/);
    const l = await r.ports.store.list(CLIENT, "web-use");
    expect(l.ok && l.records.map((x) => x.record.ms !== undefined))
      .toEqual([true, true]);
  });
  it("refuses a form field the input does not have", async () => {
    const { host } = await rig("copywriter", fakeWeb([]));
    const a = ask(await host.call("web_read", { mode: "read",
      address: "https://news.example/x", form: { a: 1 } }));
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/^bad-input/);
  });
});

const CAP = { address: "https://bakery.example/menu" };

describe("web_capture", () => {
  it.each(["web-developer", "creative-director", "graphic-designer",
    "marketing-strategist", "seo-specialist",
    "quality-reviewer"])("lets %s capture the client's site", async (g) => {
    const log: string[] = [];
    const { host, r } = await rig(g, fakeWeb(log));
    const a = ask(await host.call("web_capture", CAP));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.status).toBe("captured");
    expect(a.output.asData).toBe(true);
    expect(log).toEqual([`capture ${CAP.address} video=false`]);
    const f = a.output.files as { name: string; id: string }[];
    expect(f).toHaveLength(1);
    expect(f[0]!.id).toMatch(/^demo-bakery\/evidence\//);
    expect(JSON.stringify(a.output)).not.toMatch(/mf-capture/);
    expect(a.output.manifest.views[0].pictures.full)
      .toBe(`file:${f[0]!.id}`);
    const bytes = await r.ports.files.read(CLIENT, f[0]!.id);
    expect(bytes.ok && Array.from(bytes.bytes)).toEqual(Array.from(PNG));
  });
  it("refuses every other role", async () => {
    for (const g of ["copywriter", "account-manager", "ppc-specialist",
      "cro-specialist"]) {
      const log: string[] = [];
      const { host } = await rig(g, fakeWeb(log));
      const a = ask(await host.call("web_capture", CAP));
      expect(a.ok).toBe(false);
      expect(a.message).toMatch(/^not-your-document/);
      expect(log).toEqual([]);
    }
  });
  it("refuses another host with how to add it, as an answer", async () => {
    const log: string[] = [];
    const { host } = await rig("seo-specialist", fakeWeb(log));
    const a = ask(await host.call("web_capture", { address:
      "https://rival.example/" }));
    expect(a.ok).toBe(true);
    expect(a.output.status).toBe("refused");
    expect(a.output.why).toMatch(/signed document/);
    expect(log).toEqual([]);
  });
  it("opens a rival named in a signed document, not a draft", async () => {
    const log: string[] = [];
    const { host, r } = await rig("seo-specialist", fakeWeb(log));
    const rival = (b: any) => {
      b.competitors.set[0] = { ...b.competitors.set[0], name: "Rayyan",
        website: "https://rayyan.example" };
      return b;
    };
    await storeDoc(r, "research-dossier", 1, "draft", {}, undefined,
      false, rival);
    const no = ask(await host.call("web_capture", { address:
      "https://rayyan.example/" }));
    expect(no.output.status).toBe("refused");
    await storeDoc(r, "research-dossier", 2, "signed-off", { signOff: {
      by: "account-manager", date: "2026-12-06" } }, undefined, false,
    rival);
    const yes = ask(await host.call("web_capture", { address:
      "https://rayyan.example/" }));
    expect(yes.output.status).toBe("captured");
    expect(yes.output.whose).toBe("rival Rayyan");
  });
  it("opens a reference link of a signed brief only", async () => {
    const log: string[] = [];
    const { host, r } = await rig("creative-director", fakeWeb(log));
    const ref = (b: any) => {
      b.competitors[0].siteAddress = "admired.example/shop";
      return b;
    };
    await storeDoc(r, "client-brief", 7, "draft", {}, undefined, false,
      ref);
    const a = { address: "https://admired.example/shop" };
    expect(ask(await host.call("web_capture", a)).output.status)
      .toBe("refused");
    await storeDoc(r, "client-brief", 8, "signed-off", { signOff: {
      by: "account-manager", date: "2026-12-06" } }, undefined, false,
    ref);
    expect(ask(await host.call("web_capture", a)).output.status)
      .toBe("captured");
  });
  it("asks for no video unless told, and counts each capture", async () => {
    const log: string[] = [];
    const { host } = await rig("web-developer", fakeWeb(log),
      { webCaptures: 2 });
    await host.call("web_capture", CAP);
    await host.call("web_capture", { ...CAP, video: true });
    expect(log.map((l) => l.split(" ").pop()))
      .toEqual(["video=false", "video=true"]);
    const third = ask(await host.call("web_capture", CAP));
    expect(third.message).toMatch(/^over-quota: this task has made 2 of 2/);
  });
});

const IG = "https://www.instagram.com/sandcafe/";
const SITE = "https://bakery.example/";

describe("web_capture glance (LEDGER 4ec)", () => {
  const readSite = (host: any) => host.call("web_read", { mode: "read",
    address: SITE });
  const glanceIt = (host: any, address = IG) => host.call("web_capture",
    { address, glance: true });

  it("looks once at a profile the client's site linked, as one look",
    async () => {
      const log: string[] = [];
      const { host, r } = await rig("marketing-strategist",
        fakeWeb(log, { links: [IG, "https://bakery.example/menu"] }));
      expect(ask(await readSite(host)).ok).toBe(true);
      const a = ask(await glanceIt(host));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.status).toBe("glanced");
      expect(a.output.asData).toBe(true);
      expect(a.output.glance.text).toBe("12.4K followers");
      expect(a.output.glance.note).toMatch(/one look, not insights/);
      expect(a.output.glance.signInWall).toBe(false);
      expect(a.output.files).toHaveLength(1);
      expect(JSON.stringify(a.output)).not.toMatch(/mf-capture/);
      const b = await r.ports.files.read(CLIENT, a.output.files[0].id);
      expect(b.ok && Array.from(b.bytes)).toEqual(Array.from(PNG));
      expect(log.filter((l) => l.startsWith("glance"))).toEqual(
        [`glance ${IG}`]);
    });
  it("refuses a profile no page of the client's site linked, and "
    + "says how", async () => {
    const log: string[] = [];
    const { host } = await rig("marketing-strategist", fakeWeb(log));
    await readSite(host);
    const a = ask(await glanceIt(host));
    expect(a.output.status).toBe("refused");
    expect(a.output.why).toMatch(/linked.*web_read/);
    expect(log.some((l) => l.startsWith("glance"))).toBe(false);
  });
  it("is for social profile pages only", async () => {
    const log: string[] = [];
    const { host } = await rig("marketing-strategist", fakeWeb(log,
      { links: ["https://rival.example/"] }));
    await readSite(host);
    const a = ask(await glanceIt(host, "https://rival.example/"));
    expect(a.output.status).toBe("refused");
    expect(a.output.why).toMatch(/social/);
  });
  it("makes one glance per profile per task", async () => {
    const log: string[] = [];
    const { host } = await rig("seo-specialist", fakeWeb(log,
      { links: [IG] }));
    await readSite(host);
    expect(ask(await glanceIt(host)).output.status).toBe("glanced");
    const again = ask(await glanceIt(host));
    expect(again.output.status).toBe("refused");
    expect(again.output.why).toMatch(/already/);
    expect(log.filter((l) => l.startsWith("glance"))).toHaveLength(1);
  });
  it("reports a sign-in wall with what was visible", async () => {
    const { host } = await rig("marketing-strategist", fakeWeb([],
      { links: [IG], glanceWall: true }));
    await readSite(host);
    const a = ask(await glanceIt(host));
    expect(a.output.status).toBe("walled");
    expect(a.output.glance.signInWall).toBe(true);
    expect(a.output.why).toMatch(/not seen: behind a sign-in/);
    expect(a.output.glance.text).toBe("12.4K followers");
  });
  it("keeps the roles and counts it as a capture", async () => {
    const no = await rig("copywriter", fakeWeb([], { links: [IG] }));
    await readSite(no.host);
    expect(ask(await glanceIt(no.host)).ok).toBe(false);
    const { host } = await rig("seo-specialist", fakeWeb([],
      { links: [IG, "https://www.facebook.com/sandcafe"] }),
    { webCaptures: 1 });
    await readSite(host);
    expect(ask(await glanceIt(host)).output.status).toBe("glanced");
    const over = ask(await glanceIt(host,
      "https://www.facebook.com/sandcafe"));
    expect(over.message).toMatch(/^over-quota: this task has made 1 of 1/);
  });
});
