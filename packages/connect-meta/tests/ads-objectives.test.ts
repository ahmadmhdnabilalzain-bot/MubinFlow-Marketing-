// Leads, sales, click-to-WhatsApp, click-to-Messenger and app
// installs, against a scripted Meta. Every build is paused; every
// missing field is refused before any request.
import { describe, expect, it } from "vitest";
import { ads, CLIENT, CR1, CR2, ready, spec } from "./adskit";

const KEY = (n: number) => `obj-key-${String(n).padStart(8, "0")}`;
const PAGE = "100200300400", HASH = "a".repeat(32);
const copy = { [CR1]: { message: "Book a tasting", headline: "Fresh daily",
  imageHash: HASH }, [CR2]: { message: "Order today", imageHash: HASH } };
const form = { name: "Tasting form", locale: "EN_GB" as const,
  questions: [{ type: "FULL_NAME" }, { type: "EMAIL" },
    { type: "CUSTOM", key: "party_size", label: "Party size" }],
  privacyUrl: "https://example.ae/privacy", privacyText: "Privacy",
  thankYou: { title: "Thank you", body: "We will call you." },
  followUpUrl: "https://example.ae/thanks" };
const lead = (over: object = {}) => ({ kind: "instant-form", pageId: PAGE,
  link: "https://example.ae", copy, form, ...over });
const sales = (over: object = {}) => ({ kind: "website-sales",
  pixelId: "99887766", event: "PURCHASE", ...over });
const wa = (over: object = {}) => ({ kind: "whatsapp", pageId: PAGE,
  phone: "971501234567", copy, ...over });
const ms = (over: object = {}) => ({ kind: "messenger", pageId: PAGE,
  copy, ...over });
const app = (over: object = {}) => ({ kind: "app", appId: "5544332211",
  store: "google", storeUrl: "https://play.google.com/store/apps/"
    + "details?id=ae.example", ...over });
/** Settings are JSON, so a field set to `undefined` is left out. */
const clean = (v: unknown) => v === undefined ? v
  : JSON.parse(JSON.stringify(v));
/** A plan with no goal or billing of its own, as the objectives allow. */
const bare = (settings: object, common: object = {}) => {
  const x = spec(clean(settings), common);
  const set = x.platform.settings;
  for (const k of ["optimizationGoal", "billingEvent"]) {
    if (!(k in settings)) delete set[k];
  }
  return x;
};
const make = (objective: string, destination: unknown, more: object = {}) =>
  bare({ destination, posts: {}, ...more }, { objective });
const run = async (n: number, s: any, h = ads()) => {
  const x = await ready(h);
  const a: any = await x.r.connector.createCampaign(x.w, CLIENT,
    { idempotencyKey: KEY(n), spec: s });
  return { ...x, a, f: h.seen.posts.map((p) => ({ path: p.path
    .replace(/^\/v[\d.]+\//, ""), form: p.form })) };
};
const edge = (f: { path: string; form: URLSearchParams }[],
  end: string) =>
  f.filter((p) => p.path.endsWith(end));
const json = (v: string | null) => JSON.parse(v!);

describe("leads from an instant form", () => {
  it("makes the form, then paused lead ads that open it", async () => {
    const { a, f } = await run(1, make("leads", lead()));
    expect(a).toMatchObject({ ok: true, campaign: { state: "paused" } });
    const c = edge(f, "/campaigns")[0]!.form;
    expect(c.get("objective")).toBe("OUTCOME_LEADS");
    const s = edge(f, "/adsets")[0]!.form;
    expect([s.get("destination_type"), s.get("optimization_goal"),
      s.get("billing_event"), s.get("status")]).toEqual(["ON_AD",
      "LEAD_GENERATION", "IMPRESSIONS", "PAUSED"]);
    expect(json(s.get("promoted_object"))).toEqual({ page_id: PAGE });
    const fm = edge(f, `${PAGE}/leadgen_forms`)[0]!.form;
    expect(json(fm.get("privacy_policy")).url).toBe(
      "https://example.ae/privacy");
    expect(json(fm.get("thank_you_page")).title).toBe("Thank you");
    expect(json(fm.get("questions"))[2]).toEqual({ type: "CUSTOM",
      key: "party_size", label: "Party size" });
    const cr = json(edge(f, "/adcreatives")[0]!.form
      .get("object_story_spec"));
    expect(cr.link_data.call_to_action).toEqual({ type: "LEARN_MORE",
      value: { lead_gen_form_id: expect.stringMatching(/^\d+$/) } });
    expect(cr.link_data.image_hash).toBe(HASH);
    for (const p of f) if (p.form.has("status")) expect(
      p.form.get("status")).toBe("PAUSED");
  });
  it("uses a form already made and makes none", async () => {
    const { a, f } = await run(2, make("leads", lead(
      { form: { id: "123456789" } })));
    expect(a.ok).toBe(true);
    expect(edge(f, "/leadgen_forms")).toHaveLength(0);
    expect(json(edge(f, "/adcreatives")[0]!.form.get(
      "object_story_spec")).link_data.call_to_action.value)
      .toEqual({ lead_gen_form_id: "123456789" });
  });
  it.each([
    ["no destination", undefined],
    ["no thank-you screen", lead({ form: { ...form,
      thankYou: undefined } })],
    ["no privacy link", lead({ form: { ...form, privacyUrl: undefined } })],
    ["an http privacy link", lead({ form: { ...form,
      privacyUrl: "http://example.ae/p" } })],
    ["no questions", lead({ form: { ...form, questions: [] } })],
    ["no way to reach the person", lead({ form: { ...form, questions:
      [{ type: "FULL_NAME" }, { type: "CITY" }] } })],
    ["a custom question with no label", lead({ form: { ...form,
      questions: [{ type: "EMAIL" }, { type: "CUSTOM", key: "x1" }] } })],
    ["a question twice", lead({ form: { ...form, questions:
      [{ type: "EMAIL" }, { type: "EMAIL" }] } })],
    ["a creative with no words", lead({ copy: { [CR1]: copy[CR1] } })],
    ["a sales destination", sales()],
  ])("refuses %s before any request", async (_n, d) => {
    const h = ads(), x = await ready(h), before = x.r.seen.length;
    const a = await x.r.connector.createCampaign(x.w, CLIENT, {
      idempotencyKey: KEY(3), spec: make("leads", d) });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(x.r.seen).toHaveLength(before);
    expect(h.seen.posts).toHaveLength(0);
  });
  it("refuses a goal that does not fit", async () => {
    const { a } = await run(4, make("leads", lead(), {
      optimizationGoal: "LINK_CLICKS" }));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("sales from a pixel and an event", () => {
  it("optimises for the event, with the dataset as promoted object",
    async () => {
      const { a, f } = await run(5, make("sales", sales()));
      expect(a.ok).toBe(true);
      expect(edge(f, "/campaigns")[0]!.form.get("objective")).toBe(
        "OUTCOME_SALES");
      const s = edge(f, "/adsets")[0]!.form;
      expect([s.get("optimization_goal"), s.get("billing_event"),
        s.has("destination_type")]).toEqual(["OFFSITE_CONVERSIONS",
        "IMPRESSIONS", false]);
      expect(json(s.get("promoted_object"))).toEqual({ pixel_id:
        "99887766", custom_event_type: "PURCHASE" });
    });
  it.each([
    ["no pixel", sales({ pixelId: undefined })],
    ["no event", sales({ event: undefined })],
    ["an event outside the funnel", sales({ event: "CONTENT_VIEW" })],
    ["a pixel that is not an id", sales({ pixelId: "abc" })],
  ])("refuses %s", async (_n, d) => {
    const { a, f } = await run(6, make("sales", d));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(f).toHaveLength(0);
  });
});

describe("click-to-WhatsApp and click-to-Messenger", () => {
  it("WhatsApp: engagement, WHATSAPP, CONVERSATIONS, the number",
    async () => {
      const { a, f } = await run(7, make("messages", wa()));
      expect(a.ok).toBe(true);
      expect(edge(f, "/campaigns")[0]!.form.get("objective")).toBe(
        "OUTCOME_ENGAGEMENT");
      const s = edge(f, "/adsets")[0]!.form;
      expect([s.get("destination_type"), s.get("optimization_goal"),
        s.get("billing_event")]).toEqual(["WHATSAPP", "CONVERSATIONS",
        "IMPRESSIONS"]);
      expect(json(s.get("promoted_object"))).toEqual({ page_id: PAGE,
        whatsapp_phone_number: "971501234567" });
      const cr = json(edge(f, "/adcreatives")[0]!.form
        .get("object_story_spec"));
      expect(cr.link_data.call_to_action).toEqual({ type:
        "WHATSAPP_MESSAGE", value: { app_destination: "WHATSAPP" } });
    });
  it("Messenger: MESSENGER and the Page", async () => {
    const { a, f } = await run(8, make("messages", ms()));
    expect(a.ok).toBe(true);
    const s = edge(f, "/adsets")[0]!.form;
    expect([s.get("destination_type"), s.get("optimization_goal")])
      .toEqual(["MESSENGER", "CONVERSATIONS"]);
    expect(json(s.get("promoted_object"))).toEqual({ page_id: PAGE });
    expect(json(edge(f, "/adcreatives")[0]!.form.get("object_story_spec"))
      .link_data.call_to_action).toEqual({ type: "MESSAGE_PAGE",
      value: { app_destination: "MESSENGER" } });
  });
  it.each([
    ["no number", wa({ phone: undefined })],
    ["a number with a plus sign", wa({ phone: "+971501234567" })],
    ["no Page", ms({ pageId: undefined })],
    ["no image for a creative", ms({ copy: { [CR1]: { message: "Hi" },
      [CR2]: copy[CR2] } })],
    ["a lead destination", lead()],
  ])("refuses %s", async (_n, d) => {
    const { a, f } = await run(9, make("messages", d));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(f).toHaveLength(0);
  });
});

describe("app installs", () => {
  it("promotes the app and its store page, on mobile Android",
    async () => {
      const { a, f } = await run(10, make("app-installs", app()));
      expect(a.ok).toBe(true);
      expect(edge(f, "/campaigns")[0]!.form.get("objective")).toBe(
        "OUTCOME_APP_PROMOTION");
      const s = edge(f, "/adsets")[0]!.form;
      expect([s.get("optimization_goal"), s.get("billing_event"),
        s.has("destination_type")]).toEqual(["APP_INSTALLS",
        "IMPRESSIONS", false]);
      expect(json(s.get("promoted_object"))).toEqual({ application_id:
        "5544332211", object_store_url: expect.stringContaining(
          "play.google.com") });
      expect(json(s.get("targeting"))).toMatchObject({ device_platforms:
        ["mobile"], user_os: ["Android"], geo_locations:
        { countries: ["AE"] } });
    });
  it("an App Store app targets iOS", async () => {
    const { f } = await run(11, make("app-installs", app({ store: "apple",
      storeUrl: "https://apps.apple.com/ae/app/example/id123" })));
    expect(json(edge(f, "/adsets")[0]!.form.get("targeting")).user_os)
      .toEqual(["iOS"]);
  });
  it.each([
    ["no app id", app({ appId: undefined })],
    ["no store address", app({ storeUrl: undefined })],
    ["an App Store address for Google Play", app({
      storeUrl: "https://apps.apple.com/ae/app/x/id1" })],
    ["a goal outside the list", app()],
  ])("refuses %s", async (n, d) => {
    const { a, f } = await run(12, make("app-installs", d,
      n.startsWith("a goal") ? { optimizationGoal: "REACH" } : {}));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(f).toHaveLength(0);
  });
});

describe("what stays as it was", () => {
  it("video views stay refused; traffic still needs its posts",
    async () => {
      const v = await run(13, make("video-views", undefined));
      expect(v.a).toMatchObject({ ok: false, code:
        "operation-not-offered" });
      const t = await run(14, bare({ posts: {},
        optimizationGoal: "LINK_CLICKS", billingEvent: "IMPRESSIONS" }));
      expect(t.a).toMatchObject({ ok: false, code: "invalid-input" });
      const g = await run(15, bare({ posts: { [CR1]: "1001_501",
        [CR2]: "1001_502" } }));
      expect(g.a).toMatchObject({ ok: false, code: "invalid-input" });
    });
  it("a repeat with the key makes nothing twice", async () => {
    const h = ads(), x = await ready(h);
    const i = { idempotencyKey: KEY(16), spec: make("leads", lead()) };
    await x.r.connector.createCampaign(x.w, CLIENT, i);
    const n = h.seen.posts.length;
    expect(await x.r.connector.createCampaign(x.w, CLIENT, i))
      .toMatchObject({ ok: true, replayed: true });
    expect(h.seen.posts).toHaveLength(n);
  });
});
