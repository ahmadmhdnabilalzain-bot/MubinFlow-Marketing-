// What a client reads never says how the work was made (LEDGER 4bn,
// 4bh): no model, provider or tool by name, no count of agents or
// runs, no cost to the agency, no machine time. Every client screen is
// rendered with a test client's data and its text scanned; so are the
// words of the screens, the invoice rows and a quotation. The words
// are the host's own list (the same one that refuses a client
// document at submit); what the agents write is theirs (4le).
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" },
}));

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
    "askRevision", "approvePiece", "disconnectPlatform"].map((n) =>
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
const ok = <T>(value: T) => ({ ok: true as const, value });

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
vi.mock("../src/server/host", () => ({ kit: async () => ({}) }));
// no host here: an order's own words come from its records
vi.mock("../src/server/data/order-truth", async (real) => ({
  ...await real<object>(), orderServices: async () => [],
  answersDue: async () => undefined, heldWhy: async () => undefined }));

import ClientHome from "../src/app/client/page";
import Plan from "../src/app/client/plan/page";
import Orders from "../src/app/client/orders/page";
import Waiting from "../src/app/client/waiting/page";
import Setup from "../src/app/client/setup/page";
import { marketingClientWordIn } from "@payroll/contract";
import { marketingNamesCheck } from
  "../../../packages/marketing/src/marketing/services/toolhost-prices";

const text = (html: string) => html.replace(/<[^>]*>/g, " ")
  .replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&")
  .replace(/&quot;/g, '"').replace(/\s+/g, " ");

const none = Promise.resolve({});
const screens: Record<string, () => Promise<unknown>> = {
  home: () => ClientHome(),
  plan: () => Plan(),
  orders: () => Orders(),
  waiting: () => Waiting({ searchParams: none }),
  ...Object.fromEntries(["business", "files", "platforms", "content",
    "budgets", "people"].map((s) => [`setup-${s}`, () => Setup({
    searchParams: Promise.resolve({ step: s }) })])),
};
/** A page as the client reads it: its server components awaited. */
const render = async (page: unknown) => {
  const { prelude } = await prerender(page as never);
  return text(await new Response(prelude as never).text());
};
const shown = async (name: string) => render(await screens[name]!());

beforeEach(() => { hoisted.lang.value = "en"; });

describe("the host's words for how the work was made", () => {
  it.each([
    ["Six agents worked on your plan", "agents worked"],
    ["Made by 5 agents worked in 3 runs", "5 agents worked"],
    ["This cost us AED 40 to make", "cost us"],
    ["Our generation cost was low", "generation cost"],
    ["The machines took 12 minutes of machine time", "machine time"],
    ["How many agents made this?", "How many agents"],
    ["Made with Seedance", "seedance"],
    ["Voice by ElevenLabs", "elevenlabs"],
    ["عمل ستة وكلاء على خطتك", "وكلاء"],
  ])("finds how it was made in %s", (t, hit) => {
    expect(marketingClientWordIn(t)?.toLowerCase()).toContain(
      hit.toLowerCase());
  });
  it("leaves the client's own marketing figures alone", () => {
    for (const t of ["Your cost per click fell to AED 2",
      "Our account manager answers in a day",
      "Estate agents in Dubai respond to a clear price",
      "3 creator-style films of 30 seconds each"]) {
      expect(marketingClientWordIn(t), t).toBeNull();
    }
  });
  it("refuses a client document that says it, and not an internal one",
    () => {
      const body = { summary: "Seven agents worked on this." };
      expect(marketingNamesCheck("agency-recommendation", body))
        .toMatch(/agents worked/);
      expect(marketingNamesCheck("agency-recommendation",
        { summary: "It cost us AED 40 to make." })).toMatch(/cost us/);
      expect(marketingNamesCheck("agency-recommendation",
        { summary: "Three options, priced in AED." })).toBeNull();
      expect(marketingNamesCheck("effort-log", body)).toBeNull();
    });
});

describe("what every client screen says", () => {
  it.each(Object.keys(screens))("the %s screen carries no such word",
    async (name) => {
      for (const lang of ["en", "ar"] as const) {
        hoisted.lang.value = lang;
        const t = await shown(name);
        expect(t.length, name).toBeGreaterThan(20);
        expect(marketingClientWordIn(t), `${name} ${lang}`).toBeNull();
      }
    });
  it("shows a quotation as counts and a total price only", async () => {
    const t = await shown("plan");
    expect(t).toMatch(/960\.00/);
    expect(marketingClientWordIn(t)).toBeNull();
  });
  it("catches a screen that does say it", async () => {
    vi.doMock("../src/server/data/mine-money", () => ({
      offeredTiers: async () => ok({ version: 1, tiers: [{ ...tier,
        lines: [line("Seven agents worked on this reel")] }] }),
      moneyOf: async () => ok({ orders: [], invoices: [] }),
      priced: async () => [],
    }));
    vi.resetModules();
    const Again = (await import("../src/app/client/plan/page")).default;
    const t = await render(await Again());
    expect(marketingClientWordIn(t)).not.toBeNull();
    vi.doUnmock("../src/server/data/mine-money");
  });
});

describe("the words of the client's screens and documents", () => {
  const WORDED = ["me", "signup", "client", "shell", "refusal",
    "firstShot", "unsubscribe", "standing"] as const;
  const strings = (v: unknown, out: string[] = []): string[] => {
    if (typeof v === "string") out.push(v);
    else if (v && typeof v === "object") {
      Object.values(v).forEach((x) => strings(x, out));
    }
    return out;
  };
  it.each(WORDED)("%s carries none in either language", (ns) => {
    for (const m of [en, ar]) {
      for (const s of strings((m as Record<string, unknown>)[ns])) {
        expect(marketingClientWordIn(s), s).toBeNull();
      }
    }
  });
  it("words every invoice row the same way", async () => {
    const { invoiceRows } = await import("@payroll/marketing-signup");
    const rows = invoiceRows({ title: "Invoice", number: "INV-1",
      issuedOn: "2026-12-01", supplier: { name: "Agency" },
      customer: { name: "Bakes" }, lines: [{ kind: "content",
        description: "picture post on instagram", quantity: 12,
        unitFils: 4_000, netFils: 48_000 }], netFils: 48_000,
      grossFils: 48_000 } as never);
    for (const r of rows) {
      for (const s of [r.en, r.ar, r.value ?? ""]) {
        expect(marketingClientWordIn(s), s).toBeNull();
      }
    }
  });
});
