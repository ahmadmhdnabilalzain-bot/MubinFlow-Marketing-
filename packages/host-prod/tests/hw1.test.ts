// Round 35, HW1: what the packages now offer, wired into the host. Each
// part is live only behind its key and says what is missing without it.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  MARKETING_TERMS_PLAIN_AR, MARKETING_TERMS_PLAIN_EN,
} from "@payroll/marketing-signup";
import { hostServices } from "../src";
import { assumptionReopens } from "../src/reopens";
import { briefBook } from "../src/first-shot";
import {
  CLIENT, ENV, FULL, freshDb, host,
} from "./kit";

const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" };
const OPERATOR = { userId: "u-op-1", name: "Olu Operator",
  role: "operator" };
const WORDING = { version: "svc-1", wording: MARKETING_TERMS_PLAIN_EN,
  wordingAr: MARKETING_TERMS_PLAIN_AR };
const hashOf = (w: typeof WORDING) => createHash("sha256")
  .update(`${w.wording}\n${w.wordingAr}`).digest("hex");
const HASH = hashOf(WORDING);
const part = (h: Awaited<ReturnType<typeof host>>, id: string) =>
  h.report().parts.find((p) => p.id === id);

const withTelr = (secrets = true) => ({
  secrets: { ...FULL.secrets, ...(secrets ? { "telr-store": "TELR_STORE",
    "telr-auth": "TELR_AUTH", "telr-hook": "TELR_HOOK" } : {}) },
  vendors: { stripe: FULL.vendors!.stripe!, telr: { on: true,
    storeSecret: "telr-store", authSecret: "telr-auth",
    webhookSecret: "telr-hook" } } });
const TELR_ENV = { ...ENV, TELR_STORE: "12345", TELR_AUTH: "auth-key-1",
  TELR_HOOK: "hook-secret-1" };

describe("Telr is the payment vendor behind its three secrets", () => {
  it("is chosen when the store, the key and the hook are stored",
    async () => {
      const h = await host(await freshDb(), { env: TELR_ENV },
        withTelr());
      expect((await hostServices(h).signup()).provider).toBe("telr");
      expect(part(h, "payments")).toMatchObject({ state: "on" });
      expect(part(h, "payments")!.note).toContain("Telr");
      await h.close();
    });
  it("says which secret is missing and falls back, never to a dead end",
    async () => {
      const h = await host(await freshDb(), { env: ENV }, withTelr());
      const p = part(h, "payments:telr")!;
      expect(p.state).toBe("not-connected");
      expect(p.note).toContain("telr-store");
      expect((await hostServices(h).signup()).provider).toBe("scripted");
      await h.close();
    });
});

describe("service terms reach billing", () => {
  async function setup() {
    const h = await host(await freshDb());
    const owner = (h.test.identity.signIn(OWNER, CLIENT) as any).session;
    const s = hostServices(h);
    const card = ((await h.ports.payments.saveCard(CLIENT,
      { providerRef: "pm_demo_a1" })) as any).cardRef;
    const id = "00000000-0000-4000-8000-00000000a00a";
    const e: any = await s.billing.orderEstimate({ session: owner,
      client: CLIENT, id, route: "logo", inquiry: "brief-1",
      scope: { markName: "Demo", languages: ["en", "ar"],
        usageList: ["card", "sign"], colours: ["#112233"] },
      sheet: { workMicros: 10_000_000, roundMicros: 2_000_000,
        sheetDate: "2026-12-07",
        lines: [{ label: "logo routes", count: 2 }] } });
    const pay = () => s.billing.orderService({ session: owner,
      client: CLIENT, id, cardRef: card,
      expectedPrice: e.order.estimate.price, termsAccepted: true,
      termsHash: HASH });
    return { h, e, pay };
  }
  it("refuses payment until the operator sets the terms", async () => {
    const { h, e, pay } = await setup();
    expect(e.ok).toBe(true);
    expect(part(h, "service-terms")!.state).toBe("not-connected");
    expect(await pay()).toMatchObject({ ok: false, code: "no-terms" });
    await h.close();
  });
  it("takes payment once the operator has set them; only an operator",
    async () => {
      const { h, pay } = await setup();
      const t = WORDING;
      expect(await h.terms.set(OWNER, t)).toMatchObject(
        { ok: false, code: "not-permitted" });
      expect(await h.terms.set(OPERATOR, { ...t, version: "x y" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(await h.terms.set(OPERATOR, t)).toMatchObject({ ok: true,
        terms: { wordingHash: HASH } });
      expect(await pay()).toMatchObject({ ok: true, already: false });
      await h.close();
    });
  it("refuses terms that lack a plain point, in either language",
    async () => {
      const { h } = await setup();
      const lacksEn = { ...WORDING, wording: WORDING.wording
        .replace("Payments are not refunded.\nWe give no credits.", "") };
      const lacksAr = { ...WORDING, wordingAr: WORDING.wordingAr
        .replace("لا تُرَدّ المبالغ المدفوعة.\nولا نمنح أرصدة.", "") };
      expect(await h.terms.set(OPERATOR, lacksEn)).toMatchObject(
        { ok: false, code: "invalid-input",
          message: expect.stringContaining("en:money") });
      expect(await h.terms.set(OPERATOR, lacksAr)).toMatchObject(
        { ok: false, code: "invalid-input",
          message: expect.stringContaining("ar:money") });
      expect(h.terms.get()).toBeUndefined();
      await h.close();
    });
  it("keeps the terms across a restart", async () => {
    const db = await freshDb();
    const h = await host(db);
    const two = { ...WORDING, version: "svc-2" };
    await h.terms.set(OPERATOR, two);
    const again = await host(db);
    expect(again.terms.get()).toEqual({ version: "svc-2",
      wordingHash: hashOf(two) });
    expect(part(again, "service-terms")).toMatchObject({ state: "on" });
    await h.close(); await again.close();
  });
});

describe("site set-up is wired behind the staging login", () => {
  const site = { secrets: { ...FULL.secrets, "rev-user": "REV_USER",
    "rev-pass": "REV_PASS" }, site: { on: true,
    reviewUserSecret: "rev-user", reviewPassSecret: "rev-pass" } };
  it("is off by default, saying so", async () => {
    const h = await host(await freshDb());
    expect(part(h, "site-host")!.state).toBe("off");
    expect(part(h, "site-integration")!.state).toBe("off");
    expect(part(h, "site-runtime")!.state).toBe("on");
    expect(h.site.deploy).toBeUndefined();
    await h.close();
  });
  it("names the missing login when on without it", async () => {
    const h = await host(await freshDb(), {}, site);
    expect(part(h, "site-host")).toMatchObject({ state: "not-connected" });
    expect(part(h, "site-host")!.note).toContain("rev-user");
    expect(h.site.deploy).toBeUndefined();
    await h.close();
  });
  it("is connected with the login; client access opens by purpose",
    async () => {
      const h = await host(await freshDb(), { env: { ...ENV,
        REV_USER: "reviewer", REV_PASS: "pass-0001" } }, site);
      expect(part(h, "site-host")!.state).toBe("on");
      expect(part(h, "site-integration")!.state).toBe("on");
      expect(h.site.deploy?.review).toEqual({ user: "reviewer",
        pass: "pass-0001" });
      for (const purpose of [h.site.purposes.host,
        h.site.purposes.integration]) {
        const s: any = await h.ports.secrets.seal(CLIENT, { purpose,
          value: "client-token-0001" });
        const o: any = await h.ports.secrets.open(CLIENT, s.ref,
          h.site.deploy!.adapter);
        expect(o).toMatchObject({ ok: true, value: "client-token-0001" });
      }
      await h.close();
    });
});

describe("an answer that replaces an assumed fact reopens its documents",
  () => {
    const MARK = { basis: "Benchmark for baby-product stores, UAE",
      source: "skills/measurement/benchmarks.md", date: "2026-12-01" };
    const brief = (media: unknown) => ({ snapshot: { tradeName: "Nest" },
      budget: { mediaMonthly: media, platformPayer: "client-card" } });
    /** A host whose stored documents are the ones a test gives. */
    async function rig() {
      const h = await host(await freshDb());
      const docs: any[] = [];
      const store = { list: async () => ({ ok: true,
        records: docs.map((d) => ({ record: d })) }) };
      const put = (artifact: string, version: number, body: unknown) =>
        docs.push({ envelope: { artifact, version }, body });
      const look = () => assumptionReopens({ ports: { store }, db: h.db,
        time: h.time } as never, CLIENT);
      return { h, put, look };
    }
    it("records the brief at first look and reopens nothing", async () => {
      const { h, put, look } = await rig();
      expect(await look()).toEqual([]);
      put("client-brief", 1, brief({ assumed: "9000.00", ...MARK }));
      put("budget-allocation", 1, {});
      expect(await look()).toEqual([]);
      expect(await look()).toEqual([]);
      await h.close();
    });
    it("names the document resting on the field the answer replaced",
      async () => {
        const { h, put, look } = await rig();
        put("client-brief", 1, brief({ assumed: "9000.00", ...MARK }));
        put("budget-allocation", 1, {});
        put("measurement-plan", 1, {});
        await look();
        put("client-brief", 2, brief("12000.00"));
        const r = await look();
        expect(r.map((x) => x.artifact)).toEqual(["budget-allocation"]);
        expect(r[0]!.fields).toEqual(["budget.mediaMonthly"]);
        const kept = await h.db.query("select key from host_kv where "
          + "area = 'assumed-reopens'");
        expect(kept.rows.map((x: any) => x.key)).toEqual([
          `${CLIENT}:budget-allocation:v2`]);
        expect(await look()).toEqual([]); // looked at once
        await h.close();
      });
  });

// A host with the owner's go-ahead, as a fixture for these tests only.
const GO = { gateOpen: () => true, brief: () => "brief-1" };

describe("the first-shot gate carries the host's rules, locks, best route",
  () => {
    const ALL = ["brief", "colours", "words", "sizes", "rights"] as const;
    const spec = (o: object = {}) => ({ piece: "p1", asset: "a1",
      agent: "generation-specialist", service: "logo", kind: "picture",
      provider: "google", model: "gemini-nano-banana-3",
      prompt: "A loaf on a wooden table, warm side light",
      size: "1080x1080", references: [] as string[],
      confirmed: [...ALL], ...o }) as never;
    const said = (a: any) => (a.missing ?? []).join(" | ");
    it("is the one gate of the tools and the media adapters", async () => {
      const h = await host(await freshDb(), { shotDeps: GO });
      expect(await h.vendors.firstShot.admit(CLIENT, spec())).toMatchObject(
        { ok: true });
      await h.close();
    });
    it("refuses a rule break from the rule table", async () => {
      const h = await host(await freshDb(), { shotDeps: GO });
      const a: any = await h.vendors.firstShot.admit(CLIENT, spec({
        kind: "film-from-words", provider: "higgsfield", model: "happy_wan",
        references: ["ref-1"], size: "720p 8s" }));
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/rule images-count/);
      await h.close();
    });
    it("refuses a model off the allow-list and a picture that is not "
      + "the best route (4pa, 4pc, 4db)", async () => {
      const h = await host(await freshDb(), { shotDeps: GO });
      const film: any = await h.vendors.firstShot.admit(CLIENT, spec({
        kind: "film-from-words", provider: "higgsfield",
        model: "bytedance/seedance-2.5/text-to-video" }));
      expect(film.ok).toBe(false);
      expect(said(film)).toMatch(/not an allowed video model/);
      const pic: any = await h.vendors.firstShot.admit(CLIENT, spec({
        model: "gemini-nano-banana-2.1" }));
      expect(pic.ok).toBe(false);
      expect(said(pic)).toMatch(/not an allowed picture model/);
      expect(said(pic)).toMatch(/best route for a picture/);
      const best: any = await h.vendors.firstShot.admit(CLIENT, spec({
        kind: "film-from-words", provider: "higgsfield",
        model: "muse_video_2_0" }));
      expect(best.ok).toBe(true);
      await h.close();
    });
    it("refuses an asset that is not locked, from the stored registry",
      async () => {
        const h = await host(await freshDb(), { shotDeps: GO });
        await h.vendors.locks.save(CLIENT, [{ id: "flask",
          kind: "product", version: 1, state: "plain", status: "draft" }]);
        const a: any = await h.vendors.firstShot.admit(CLIENT, spec({
          references: ["flask"] }));
        expect(a.ok).toBe(false);
        expect(said(a)).toMatch(/flask/);
        await h.vendors.locks.save(CLIENT, [{ id: "flask",
          kind: "product", version: 2, state: "plain", status: "locked" }]);
        expect((await h.vendors.firstShot.admit(CLIENT, spec({
          references: ["flask"] }))).ok).toBe(true);
        await h.close();
      });
  });

describe("the host's gate by default (4fj, 4bt)", () => {
  const doc = (status: string, version: number) => ({ record: {
    jobNumber: "C-0001-J001",
    envelope: { artifact: "client-brief", status, version } } });
  const store = (rows: unknown[]) => ({ list: async (_c: string, _k: string,
    f: (r: any) => boolean) => ({ ok: true, records: (rows as any[])
    .filter((x) => f(x.record)) }) }) as never;
  it("gives the newest signed client brief as the brief id", async () => {
    const b = briefBook(store([doc("signed-off", 1), doc("draft", 3),
      doc("released", 2)]));
    await b.load("C-0001");
    expect(b.get("C-0001")).toBe("C-0001/C-0001-J001/client-brief-v2");
  });
  it("gives none for a client with no signed brief", async () => {
    const b = briefBook(store([doc("draft", 1)]));
    await b.load("C-0001");
    expect(b.get("C-0001")).toBeUndefined();
  });
  it("refuses every paid call on a host built with no fixture",
    async () => {
      const h = await host(await freshDb());
      const spec = {
        piece: "p1", asset: "a1", agent: "generation-specialist",
        service: "logo", kind: "picture", provider: "google",
        model: "gemini-nano-banana-3", prompt: "A loaf on a table",
        size: "1080x1080", references: [],
        confirmed: ["brief", "colours", "words", "sizes", "rights"] };
      const a: any = await h.vendors.firstShot.admit(CLIENT,
        spec as never);
      expect(a.ok).toBe(false);
      expect(a.missing.join(" ")).toMatch(/gate is closed/);
      expect(a.missing.join(" ")).toMatch(/needs a client brief id/);
    });
});
