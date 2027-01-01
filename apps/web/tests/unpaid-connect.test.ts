// LEDGER 5dq, 5dw: a sign-in opens only where a paid order of the
// client names that platform for that use. Every file of the connect
// folder is found on disk and walked: before payment no platform or
// connector is asked and nothing is stored; after payment each goes on.
// A new one without the check fails here.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { marketingChatKey } from "@payroll/contract";
import { marketingBriefHash, marketingFormChanged }
  from "@payroll/marketing/marketing";
import { NextRequest } from "next/server";
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const w = vi.hoisted(() => ({ orders: [] as { id: string; state: string;
  service?: string; lines?: { kind: string; description: string }[] }[],
forms: {} as Record<string, { platforms: { platform: string }[];
  client: string; savedAt: string }>,
chats: {} as Record<string, Record<string, unknown>>,
/** The yes kept on each order, by order id. */
kept: {} as Record<string, string[]>,
asked: [] as string[] }));
const SAYS = "You can connect this account once a paid order of yours "
  + "includes it.";
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string) => `[${k}]` }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { throw new Error(`to ${to}`); },
  notFound: () => { throw new Error("not found"); } }));
vi.mock("../src/server/seat", () => ({ CONNECT_COOKIE: "mf_connect",
  requireClientPerson: async () => ({ client: "demo-bakery",
    session: "s", signer: { name: "Noor" } }) }));
vi.mock("../src/server/data/mine-money", () => ({ moneyOf: async () =>
  ({ ok: true, value: { orders: w.orders, invoices: [] } }) }));
vi.mock("../src/server/data/mine-setup", () => ({ setupOf: async () =>
  ({ ok: true, value: { connections: [], links:
    ["instagram", "tiktok", "linkedin"].map((platform) => ({ platform,
      url: `https://www.${platform}.com/demobakery` })) } }) }));
vi.mock("../src/server/sign-in-off", () => ({
  signInOff: async () => new Set() }));
/** The two records the platforms are read from, read and written. */
const store = vi.hoisted(() => ({
  get: async (_c: string, kind: string, key: string): Promise<any> => {
    if (kind === "signup-order") {
      return { ok: true, version: 1, record: w.kept[key] ? { id: key,
        briefYes: { at: "2026-12-21T10:00:00.000Z",
          platforms: w.kept[key] } } : { id: key } };
    }
    const chat = w.chats[key];
    return chat ? { ok: true, version: 1, record: chat } : { ok: false };
  },
  replace: async (client: string, kind: string, r: any) => {
    if (kind === "intake-chat") w.chats[`${client}/${r.service}`] = r;
    else if (!r.briefYes) delete w.kept[r.id];
    return { ok: true };
  },
}));
vi.mock("../src/server/host", () => {
  const asked = (what: string, answer: unknown) => async () => {
    w.asked.push(what); return answer; };
  return { config: () => ({ origin: "https://app.test" }),
    kit: async () => ({ prod: { db: {}, time: { iso: () => "" } },
      ports: { store },
      connect: { why: () => "off",
      returnId: (p: string) => p, unlink: asked("unlink", { ok: true }),
      address: asked("address",
        { ok: true, url: "https://platform.example/auth" }),
      complete: asked("complete", { ok: true }),
      gads: { view: asked("view", { ok: true, accounts: [{ id: "1",
        name: "Demo", currency: "AED" }], customer: "1" }),
      choose: asked("choose", { ok: true }) } } }) };
});
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  socialFormRecords: () => ({}),
  readSocialForm: async (_r: unknown, _c: string, o: string) => w.forms[o],
  adsFormStore: () => ({ read: async (o: string) => w.forms[o] }),
  ADS_WIRED_DOORS: {}, adsAccountsOver: async () => ({
    buttons: async () => { w.asked.push("buttons"); return [{
      platform: "google", url: "https://connector.example/auth" }]; },
    returned: async (_c: string, _r: unknown,
      may: (order: string) => Promise<boolean>) => {
      const yes = await may("o1");
      if (yes) w.asked.push("returned");
      return yes;
    } }) }) }));

const YES_AT = "2026-12-21T10:00:00.000Z";
const listed = (names: string[]) => names.map((platform) => ({ platform }));

/** The chat of a service as it stands after the client's yes. */
function yes(order: string, service: string, names: string[],
  held = true) {
  const chat = { service, order, floor: {}, brief: {}, benchmarks: [],
    status: "confirmed", turns: [], confirmedAt: YES_AT,
    ...(held ? { orderForm: { platforms: listed(names) } } : {}) };
  w.chats[marketingChatKey("demo-bakery", service as never)] = { ...chat,
    briefYes: { order, at: YES_AT, by: "Noor",
      hash: marketingBriefHash(chat as never) } };
}

/** Each order's form filed, and the client's yes to it. */
function says(forms: Record<string, string[]>) {
  for (const [order, names] of Object.entries(forms)) {
    w.forms[order] = { platforms: listed(names), client: "demo-bakery",
      savedAt: "2026-12-21T09:00:00.000Z" };
    yes(order, order === "o1" ? "paid-social" : "organic-social", names);
  }
}

const APP = join(import.meta.dirname, "../src/app");
const files = (dir: string): string[] => readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? files(join(dir, e.name)) : [join(dir, e.name)]);
const WALKED = files(join(APP, "client/connect"))
  .map((f) => f.slice(APP.length + 1)).sort();

const IDS = ["instagram", "google", "zernio"];
const QUERY = "?order=o1&state=st&code=cd&auth_code=cd&advertiser=1"
  + "&profileId=p1&accountId=a1";

/** One file called as the server would call it; what it sent back. */
async function call(file: string, id: string): Promise<string> {
  const mod = await import(/* @vite-ignore */ join(APP, file));
  const path = `/${file.replace(/\/(route|page|actions)\.tsx?$/, "")
    .replace("[id]", id)}`;
  const q = Object.fromEntries(new URLSearchParams(QUERY));
  try {
    if (file.endsWith("route.ts")) {
      const req = new NextRequest(`https://app.test${path}${QUERY}`,
        { headers: { cookie: `mf_connect=${id === "zernio"
          ? "instagram" : id}; mf_ads_account=1` } });
      const r: Response = await mod.GET(req,
        { params: Promise.resolve({ id }) });
      return r.headers.get("location") ?? await r.text();
    }
    if (file.endsWith("actions.ts")) {
      const f = new FormData();
      f.set("customer", "1");
      for (const act of Object.values(mod)) {
        await (act as (f: FormData) => Promise<void>)(f);
      }
      return "";
    }
    const el = await mod.default({ params: Promise.resolve({ id }),
      searchParams: Promise.resolve(q) });
    const { prelude } = await prerender(el as never);
    return new Response(prelude).text();
  } catch (e) {
    return (e as Error).message;
  }
}

async function walk(file: string) {
  const out: string[] = [];
  for (const id of file.includes("[id]") ? IDS : ["-"]) {
    out.push(await call(file, id));
  }
  return out.join("\n");
}

/** o1 the advertising order, o3 the content order, their forms filed. */
const both = (ads: string, content: string) => [
  { id: "o1", state: ads, service: "paid-social" },
  { id: "o3", state: content, service: "organic-social" }];

beforeEach(() => { w.asked = []; w.orders = both("pending", "pending");
  w.forms = {}; w.chats = {}; w.kept = {};
  says({ o1: ["google", "tiktok"], o3: ["instagram"] }); });

it("walks every file that talks to a connector", () => {
  expect(WALKED.length).toBeGreaterThan(6);
  const talks = new RegExp("connect\\??\\.(address|complete)\\(|connect"
    + "\\.gads\\b|\\.(buttons|returned)\\(");
  const outside = files(APP).filter((f) =>
    talks.test(readFileSync(f, "utf8")))
    .map((f) => f.slice(APP.length + 1))
    .filter((f) => !WALKED.includes(f));
  expect(outside).toEqual([]);
});

describe.each(WALKED)("%s", (file) => {
  it("before payment asks nothing and stores nothing", async () => {
    const out = await walk(file);
    expect(w.asked).toEqual([]);
    expect(out).not.toMatch(/platform\.example|connector\.example|r=ok/);
  });
  it("after payment goes on", async () => {
    w.orders = both("paid", "paid");
    const out = await walk(file);
    // a page may only show its button; a route or act asks the platform
    if (file.endsWith("page.tsx")) expect(out).not.toContain(SAYS);
    else expect(w.asked.length > 0 || out.includes("r=ok")).toBe(true);
  });
});

const platforms = async () => {
  const { Platforms } = await import("../src/components/client/steps-a");
  const el = await Platforms({ v: { connections: [], links: [] } as never });
  const { prelude } = await prerender(el as never);
  return new Response(prelude).text();
};
const links = async () => [...(await platforms())
  .matchAll(/href="\/client\/connect\/([a-z-]+)"/g)].map((m) => m[1]).sort();

/** What the sign-in start and return of a platform asked for. */
async function signIn(p: string) {
  w.asked = [];
  if (p === "tiktok-ads") {
    await call("client/connect/tiktok-ads-account/go/route.ts", "-");
    await call("client/connect/tiktok-ads-account/return/route.ts", "-");
  } else {
    await call("client/connect/[id]/go/route.ts", p);
    await call("client/connect/[id]/return/route.ts", p);
  }
  return w.asked;
}
const OPEN = ["address", "complete"];

describe("what an unpaid client reads", () => {
  it.each(["client/connect/[id]/page.tsx",
    "client/connect/google-ads-account/page.tsx",
    "client/connect/tiktok-ads-account/page.tsx"])("%s says why", async (f) => {
    expect(await walk(f)).toContain(SAYS);
  });
  it("is told so on the set-up page, with no sign-in to click", async () => {
    const html = await platforms();
    expect(html).not.toContain("/client/connect/");
    expect(html).toContain(SAYS);
  });
});

describe("only what a paid order names", () => {
  it.each(["logo-identity", "website"])("a paid %s opens nothing",
    async (service) => {
      w.orders = [{ id: "o2", state: "paid", service }];
      says({ o2: ["instagram", "google", "tiktok"] });
      for (const f of WALKED) await walk(f);
      expect(w.asked).toEqual([]);
      expect(await links()).toEqual([]);
    });
  it("content paid, advertising unpaid, one platform in both", async () => {
    says({ o3: ["tiktok"] });
    w.orders = both("pending", "paid");
    expect(await signIn("tiktok")).toEqual(OPEN);
    expect(await signIn("tiktok-ads")).toEqual([]);
    expect(await signIn("google-ads")).toEqual([]);
    expect(await links()).toEqual(["tiktok"]);
  });
  it("advertising paid, content unpaid, one platform in both", async () => {
    says({ o3: ["tiktok"] });
    w.orders = both("paid", "pending");
    expect(await signIn("tiktok")).toEqual([]);
    expect(await signIn("tiktok-ads")).toEqual(OPEN);
    expect(await signIn("google-ads")).toEqual(OPEN);
    expect(await links()).toEqual(["google-ads", "tiktok-ads-account"]);
  });
  it("a platform the paid order does not name stays shut", async () => {
    says({ o1: ["meta"], o3: ["tiktok"] });
    w.orders = both("paid", "paid");
    for (const p of ["linkedin", "instagram", "tiktok-ads", "google-ads"]) {
      expect(await signIn(p)).toEqual([]);
    }
    expect(await links()).toEqual(["tiktok"]);
    expect(await call("client/connect/[id]/page.tsx", "linkedin"))
      .toContain(SAYS);
  });
  it("YouTube advertising is bought on the Google Ads account", async () => {
    says({ o1: ["youtube"] });
    w.orders = both("paid", "pending");
    expect(await links()).toEqual(["google-ads"]);
  });
  it("two orders: only the paid one's platforms", async () => {
    w.orders = both("pending", "paid");
    expect(await links()).toEqual(["instagram"]);
    w.orders = both("paid", "paid");
    expect(await links())
      .toEqual(["google-ads", "instagram", "tiktok-ads-account"]);
  });
  it("a paid order that records no platforms opens nothing", async () => {
    w.orders = [{ id: "t1", state: "paid", lines: [
      { kind: "service", description: "Your social, full price" }] }];
    for (const f of WALKED) await walk(f);
    expect(w.asked).toEqual([]);
    expect(await links()).toEqual([]);
  });
  it("the ads return marks nothing when only content is paid", async () => {
    w.orders = both("pending", "paid");
    await call("client/connect/zernio/return/route.ts", "-");
    expect(w.asked).toEqual([]);
  });
});

// the platforms are those the client said yes to, never a later form
describe("what the client said yes to", () => {
  beforeEach(() => { w.orders = both("paid", "paid"); });
  const rewrite = (o: string, names: string[], savedAt: string) => {
    w.forms[o] = { platforms: listed(names), client: "demo-bakery",
      savedAt };
  };
  const LATER = "2026-12-22T09:00:00.000Z";
  const chat = (service: string) =>
    w.chats[marketingChatKey("demo-bakery", service as never)]!;
  it("a form rewritten after payment opens nothing new", async () => {
    rewrite("o3", ["linkedin"], LATER);
    expect(await signIn("linkedin")).toEqual([]);
    expect(await signIn("instagram")).toEqual(OPEN);
  });
  // the app's own road for a change on a confirmed chat: the ads form
  // saved again on its page
  const change = (names: string[]) => marketingFormChanged(
    store as never, { client: "demo-bakery", order: "o1", at: LATER,
      fields: { platforms: listed(names) } });
  it("a chat answer changed with no new yes opens nothing", async () => {
    yes("o1", "paid-social", ["google"]);
    expect(await signIn("google-ads")).toEqual(OPEN);
    await change(["tiktok", "linkedin"]);
    for (const p of ["google-ads", "tiktok-ads", "linkedin"]) {
      expect(await signIn(p)).toEqual([]);
    }
    yes("o1", "paid-social", ["tiktok", "linkedin"]);
    expect(await signIn("tiktok-ads")).toEqual(OPEN);
    expect(await signIn("google-ads")).toEqual([]);
  });
  it("a reopened brief opens nothing until the new yes", async () => {
    delete chat("organic-social")["briefYes"];
    expect(await signIn("instagram")).toEqual([]);
    yes("o3", "organic-social", ["instagram", "linkedin"]);
    expect(await signIn("linkedin")).toEqual(OPEN);
  });
  it("a chat gone on to a newer order speaks for that one", async () => {
    yes("o9", "organic-social", ["instagram"]);
    expect(await signIn("instagram")).toEqual([]);
  });
  it("a social form filed on the page, then agreed, counts", async () => {
    yes("o3", "organic-social", ["instagram"], false);
    expect(await signIn("instagram")).toEqual(OPEN);
  });
  it("an ads form saved again after the yes does not", async () => {
    yes("o1", "paid-social", ["tiktok"], false);
    expect(await signIn("tiktok-ads")).toEqual(OPEN);
    rewrite("o1", ["tiktok", "google"], LATER);
    expect(await signIn("tiktok-ads")).toEqual([]);
    expect(await signIn("google-ads")).toEqual([]);
  });
});

// the link the scheduler sends a social client comes back to its own page
describe("the return of a posting link", () => {
  const BACK = "client/connect/posting/return/route.ts";
  it("says kept to a paid content client, not that it was wrong",
    async () => {
      w.orders = [{ id: "o3", state: "paid", service: "organic-social" }];
      const out = await call(BACK, "-");
      expect(out).toContain("r=ok");
      expect(w.asked).toEqual([]);
    });
  it("says it waits for payment when only advertising is paid",
    async () => {
      w.orders = both("paid", "pending");
      expect(await call(BACK, "-")).toContain("w=pay");
    });
});

// each paid order keeps its own yes: a re-buy moves the chat on, and
// the order still running keeps what it named (5dw)
describe("two paid orders of one service", () => {
  beforeEach(() => {
    w.orders = both("pending", "paid");
    w.orders.push({ id: "o4", state: "paid", service: "organic-social" });
    w.kept = { o3: ["instagram"], o4: ["linkedin"] };
    yes("o4", "organic-social", ["linkedin"]);
  });
  it("both keep what each named", async () => {
    expect(await links()).toEqual(["instagram", "linkedin"]);
    expect(await signIn("instagram")).toEqual(OPEN);
    expect(await signIn("linkedin")).toEqual(OPEN);
  });
  it("a reopened brief takes its own order's yes only", async () => {
    delete w.kept["o4"];
    delete w.chats[marketingChatKey("demo-bakery",
      "organic-social")]!["briefYes"];
    expect(await links()).toEqual(["instagram"]);
  });
});
