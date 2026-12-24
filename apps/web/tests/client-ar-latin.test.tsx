// LEDGER 4rh: every client screen reads in Arabic when the client reads
// Arabic. Each client route is rendered in Arabic, payments off, and the
// text must hold no English sentence (two or more Latin words in a row),
// apart from brand names, money codes and the client's own data (the
// sample data below is named in DATA). A missing or hard-coded Arabic
// line fails here, with the route and the words.
import { prerender } from "react-dom/static";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  marketingClientArabicLines, marketingClientLine,
} from "@payroll/contract";
import held from "../../../org/client-arabic/held.json";

// LEDGER 4wa: the timeline's lines (4yn) are held in English until their
// Arabic passes the gate. Only those pinned lines are let through here.
const HELD_KEYS = Object.keys(held.lines.timeline);
const HELD = Object.values(held.lines.timeline).map((v) => v.join(""))
  .sort((a, b) => b.length - a.length);

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" },
}));

// The groups of this move have no seat-tier record yet, so they show the
// English; this test reads their Arabic as if each had passed the gate.
vi.mock("../../../org/client-arabic/gated.json", async (orig) => {
  const o = (await orig()) as { default: { gated: string[] } };
  return { default: { ...o.default, gated: [...o.default.gated,
    "setup-choices", "services", "service-chats", "expectation",
    "scene-chat-ui"] } };
});

vi.mock("next-intl/server", async () => {
  const msgs = {
    en: (await import("../src/messages/en.json")).default,
    ar: (await import("../src/messages/ar.json")).default,
  };
  const dig = (o: unknown, path: string): unknown => path.split(".")
    .reduce<unknown>((a, k) => (a as Record<string, unknown> | undefined)
      ?.[k], o);
  const fill = (s: string, p: Record<string, unknown> = {}) =>
    s.replace(/\{(\w+)[^}]*\}/g, (_, k) => String(p[k] ?? ""));
  const make = (ns: string) => {
    const root = () => dig(msgs[hoisted.lang.value], ns);
    const t = (k: string, p?: Record<string, unknown>) => {
      const v = dig(root(), k);
      return typeof v === "string" ? fill(v, p) : `${ns}.${k}`;
    };
    t.has = (k: string) => typeof dig(root(), k) === "string";
    return t;
  };
  return {
    getLocale: async () => hoisted.lang.value,
    getTranslations: async (ns: string | { namespace: string }) =>
      make(typeof ns === "string" ? ns : ns.namespace),
  };
});

vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "C-0042", person: "p-1",
    role: "client-owner",
    signer: { name: "Noor Owner", role: "client-owner" } }),
}));
vi.mock("../src/app/client/actions", () => Object.fromEntries(
  ["saveBusiness", "saveFiles", "saveAnswers", "savePlatforms",
    "saveContent", "saveBudgets", "savePeople", "saveChoices",
    "decideDocument", "sayNo",
    "askRevision", "approvePiece", "disconnectPlatform", "sendHelp"].map((n) =>
    [n, async () => undefined])));
vi.mock("../src/lib/line-text", () => ({
  lineNamer: async () => (d: string) => d,
}));

const piece = { id: "P-1", platform: "instagram", kind: "image",
  words: "Fresh bread every morning.", media: [], dueAt: "2026-12-20",
  state: "waiting", version: 1, returned: [] };
const line = (description: string, kind = "content") => ({ kind,
  description, quantity: 12, unitFils: 4_000, netFils: 48_000,
  taxNote: false });
const order = { id: "o-1", tier: "standard",
  period: { start: "2026-12-20", end: "2027-02-02", days: 45 },
  state: "paid", lines: [line("picture post on instagram")],
  netFils: 48_000, grossFils: 48_000, creditFils: 0 };
const tier = { tier: "standard", lines: [line("reel on tiktok, 15 seconds"),
  line("SEO and GEO", "service")], netFils: 96_000,
grossFils: 96_000 };
const ok = <T,>(value: T) => ({ ok: true as const, value });

// what each order can do now is its own module's business
vi.mock("../src/server/data/order-truth", () => ({
  truthOf: async (_s: unknown, _c: string,
    orders: { id: string; state: string }[]) => new Map(orders.map((o) =>
    [o.id, { payable: o.state !== "paid", step: null }])),
  payableNow: async (_c: string, _o: string, state: string) =>
    state !== "paid" }));
vi.mock("../src/server/data/mine-timeline", () => ({
  timelineOfClient: async () => ok({ website: true, pay: true,
    entries: [{ step: "paid", at: "2026-12-01T09:00:00.000Z",
      href: "/client/orders" }] }),
}));
vi.mock("../src/server/data/mine-money", () => ({
  moneyOf: async () => ok({ orders: [order],
    invoices: [{ number: "INV-2026-0001", issuedOn: "2026-12-01",
      grossFils: 48_000, order: "o-1" }] }),
  offeredTiers: async () => ok({ version: 1, tiers: [tier] }),
  priced: async () => [tier],
}));
vi.mock("../src/server/data/mine-ask", () => ({
  asksOf: async () => ok([
    { type: "piece", action: "a-1", hash: "h", why: "", post: piece },
    { type: "other", action: "a-2", hash: "h", what: "x", why: "" },
    { type: "document", id: "d-1", artifact: "agency-recommendation",
      name: "Recommendation", version: 1, move: "approve", tier: true,
      date: "2026-12-10", why: "", body: { summary: "Three options.",
        tiers: [{ tier: "standard", contentForPeriod: "960.00",
          boostingForPeriod: "0.00", plan: [], leavesOut: [] }] } },
  ]),
  pieceShown: async () => ok({ post: piece, paid: true }),
}));
vi.mock("../src/server/data/mine-questions", () => ({
  questionsOf: async () => ok({ version: 1, unanswered: 1,
    groups: [{ group: "business", questions: [{ field: "f", ask: "What do"
      + " you sell?", why: "So the plan fits.", waits: [], answer: "" }] }] }),
}));
vi.mock("../src/server/data/mine-figures", () => ({
  figuresOf: async () => ok({ targets: [] }),
}));
vi.mock("../src/server/data/mine-setup", () => ({
  setupOf: async () => ok({ period: "2026-12-01-31d",
    steps: { business: true, files: true, platforms: true, content: true,
      budgets: true, people: true },
    business: { en: "Bakes", ar: "مخابز", sector: "food",
      languages: ["en"], where: "Dubai" },
    files: [], website: "", notes: "", links: [], connections: [],
    content: { mode: "boxes", kinds: ["image"] },
    budgets: { contentCreating: "1000.00", boostingAndOthers: "0.00" },
    choices: { considerArabic: false },
    replies: "client", silence: null }),
}));
// no work pictures here: tests/home-month.test.ts reads them
vi.mock("../src/server/data/home-month", async (real) => ({
  ...await real<typeof import("../src/server/data/home-month")>(),
  homeMonth: async () => ({ ok: true, value: [] }),
  businessOf: async () => null,
  homeTrend: async () => ({ ok: true, value: null }),
}));
vi.mock("../src/server/host", () => ({ kit: async () => ({}) }));
vi.mock("../src/server/ads-figures", () => ({
  adsShownFor: async () => true }));


import { timelineOf, stagingOf } from "../src/lib/job-stage";
import { clockOf } from "../src/lib/job-clock";
import {
  home as homeRoute, orders as ordersRoute,
} from "@payroll/marketing-client-api";
vi.mock("../src/server/api-call", () => ({
  readApi: async (run: unknown) => run === homeRoute
    ? ok({ firstName: "نور", waiting: 1, openQuestions: 1,
      setup: { done: 2, of: 6 }, targets: [] })
    : run === ordersRoute ? ok({ orders: [{ id: "o-1", tier: "standard",
      period: { start: "2026-12-20", end: "2027-02-02" },
      state: "paid", stage: "in-progress", job: "C-0042-J001" }] })
      : { ok: false, code: "refused", message: "x" } }));
vi.mock("../src/app/auth-actions", () => ({ signOut: async () => {} }));
vi.mock("../src/app/actions", () => ({ setLocale: async () => {} }));
vi.mock("../src/app/client/job/[job]/actions", () => Object.fromEntries(
  ["saveHosting", "askChange", "checkConnected", "approveFinal",
    "connectCloudflare", "adjustSay", "sceneSay",
    "chooseMotionAction"].map((n) => [n, async () => undefined])));
const jobView = {
  job: { kind: "website", title: "Your website", number: "C-0042-J001" },
  gate: { ok: true, code: null, waiting: [] }, order: "o-1", paid: true,
  hosting: { host: "none-yet" }, rounds: [{ round: 1, request: "تغيير",
    done: false }], approval: null, live: null, grant: null,
  requestRoutings: [], chat: [], built: 1,
  stage: { rows: timelineOf({ paid: true, documentsIn: true, built: true,
    checked: true, live: false }), progress: clockOf({ paid: true,
    documentsIn: true, built: true, checked: true, live: false }) },
  staging: stagingOf({ stagingUrl: "https://staging.example/ (pw)",
    pages: [{ path: "/", lang: "en" }, { path: "/ar/", lang: "ar" }] }),
  quality: ["devices", "arabic"], steps: [{ id: "buy-domain",
    en: "Buy it.", ar: "اشترِ النطاق." }], delivery: { name: "site.zip",
    bytes: 10, at: "2026-12-20" }, next: null, tickets: [] };
vi.mock("../src/server/data/mine-job", () => ({
  jobOf: async () => ok(jobView) }));
// the motion card is open, so its Arabic words are held to the test too
vi.mock("../src/server/data/mine-motion", () => ({
  motionCard: async () => ok({ open: true, chosen: null,
    offered: ["live-3d", "film", "made-3d"], motionOffered: false,
    canChoose: true }) }));
// the scene chat is open, so its Arabic words are held to the test too
vi.mock("../src/server/data/mine-scene", () => ({
  sceneCard: async () => ok({ open: true, canSay: true, left: 2,
    pending: "Scene: scrollRate to 0.4", turns: [
      { from: "client", text: "أبطئ المشهد" },
      { from: "agent", text: "سأضبط السرعة على 0.4." }] }) }));
vi.mock("../src/components/shell", () => ({ Shell: () => null }));
vi.mock("../src/server/signup", () => ({ signupWorld: async () => ({}) }));
import ClientHome from "../src/app/client/page";
import Plan from "../src/app/client/plan/page";
import Orders from "../src/app/client/orders/page";
import Account from "../src/app/client/account/page";
import Waiting from "../src/app/client/waiting/page";
import Setup from "../src/app/client/setup/page";
import JobPage from "../src/app/client/job/[job]/page";

const none = Promise.resolve({});
const screens: Record<string, () => Promise<unknown>> = {
  home: () => ClientHome(), plan: () => Plan(), orders: () => Orders(),
  account: () => Account(),
  waiting: () => Waiting({ searchParams: none }),
  job: () => JobPage({ params: Promise.resolve({ job: "C-0042-J001" }),
    searchParams: none }),
  ...Object.fromEntries(["business", "files", "platforms", "content",
    "budgets", "people"].map((s) => [`setup-${s}`, () => Setup({
    searchParams: Promise.resolve({ step: s }) })])),
};
// brand names, money codes and the sample data the mocks hold
const DATA = ["MubinFlow", "Cloudflare", "GoDaddy", "WhatsApp", "Instagram",
  "TikTok", "YouTube", "Facebook", "LinkedIn", "Snapchat", "Pinterest",
  "Google", "WordPress", "Shopify", "Threads", "Zernio", "AED", "SEO",
  "GEO", "PDF", "Recommendation", "Three options.", "What do you sell?",
  "So the plan fits.", "Fresh bread every morning.", "Noor Owner",
  "Bakes", "Dubai", "site.zip", "Your website", "Buy it.", "picture post"
  + " on instagram", "reel on tiktok, 15 seconds"];
// Held lines are let through inside the timeline's own section only,
// so "Open" or "Done" in English anywhere else still fails.
const TIMELINE = /<section data-testid="order-timeline">[\s\S]*?<\/section>/g;
const dropHeld = (section: string) =>
  HELD.reduce((s, h) => s.split(h).join(" "), section);

// The budget form's period fields are held lines too, in their section.
const PERIOD = /<section data-testid="budget-period"[\s\S]*?<\/section>/g;
const PERIOD_HELD = Object.values(held.lines["app-setup"])
  .map((v) => v.join(""));

// The link to the client's bookings and orders is a held line too: it is
// let through inside its own paragraph only.
const COMMERCE = /<p[^>]*data-testid="commerce-link"[\s\S]*?<\/p>/g;
const COMMERCE_HELD =
  held.lines["commerce-owner"].pageTitle.join("");

// The hand-over step's line is held too (we never host or launch a
// client's site): that one line, word for word, and no other.
const HANDOVER_HELD = held.lines.order["step.hosting"].join("");

const strip = (html: string) => {
  let t = html.replace(COMMERCE, (s) => s.split(COMMERCE_HELD).join(" "))
    .replace(PERIOD, (s) =>
    PERIOD_HELD.reduce((x, h) => x.split(h).join(" "), s))
    .replace(TIMELINE, dropHeld)
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]*>/g, " ").replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  for (const d of [...DATA, HANDOVER_HELD]) t = t.split(d).join(" ");
  return t.replace(/\s+/g, " ");
};
const ENGLISH = /[A-Za-z][A-Za-z'-]+(?:[\s,.;:!?-]+[A-Za-z][A-Za-z'-]+)+/g;

describe("every client screen in Arabic holds no English sentence", () => {
  beforeEach(() => {
    hoisted.lang.value = "ar";
    vi.stubEnv("MARKETING_PAYMENTS", "0");
  });
  afterEach(() => { vi.unstubAllEnvs(); });
  it.each(Object.keys(screens))("%s", async (name) => {
    const { prelude } = await prerender(
      (await screens[name]!()) as never);
    const html = await new Response(prelude as never).text();
    const found = strip(html).match(ENGLISH) ?? [];
    expect(found, `${name}: English on the Arabic page`).toEqual([]);
  });
});

// The exemption above must not outlive its reason.
describe("the timeline's held-line exemption", () => {
  it("covers only lines that still have no gated Arabic", () => {
    const gated = marketingClientArabicLines("timeline").map((l) => l.id);
    for (const k of HELD_KEYS) {
      const line = marketingClientLine(`timeline.${k}`);
      expect(gated, k).not.toContain(`client.timeline.${k}`);
      expect(line.ar, k).toBe(line.en);
    }
  });
});
