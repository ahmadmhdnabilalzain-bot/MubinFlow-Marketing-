// The message centre over a real host (LEDGER 4qt, 4qu, 4qp): one
// client's thread from the flow's own records, read and unread, the
// replies a chat allows or refuses, the API over the same data, and
// the delivered zip: only the client it was delivered to can fetch it.
import { postFiles } from "../src/server/chat-desk-post";
import { expectServedArabic } from "./ar-served";
import { jobAct } from "../src/server/data/mine-job";
import { vi, afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import nodePath from "node:path";
import { ROUTES } from "@payroll/marketing-client-api";
import { seatOfAccess } from "../src/server/api-tokens";
import { handleApi } from "../src/server/api-v1";
import { scriptedCode } from "../src/server/auth";
import { setChatPeople } from "../src/server/chat";
import { markThreadRead, threadOf, threadSay, zipOf }
  from "../src/server/data/mine-thread";
import { setAdjustAgent } from "../src/server/job-change";
import { noChatReviewer } from "../src/server/chat-run";
import { deskRecords } from "../src/server/chat-desk-host";
import { DESK, talkKey, type Talk } from "../src/server/chat-desk-state";
import { keepZip, readZip } from "@payroll/marketing-worker-service";
import { GET as download } from
  "../src/app/client/messages/download/[job]/[version]/route";
import type { Seat } from "../src/server/seat";
import { CLIENT, jobWorld } from "./job-world";
import { seedSiteLive, seedThread } from "./thread-world";

process.env["MARKETING_AUTH"] = "scripted";
process.env["MARKETING_OPERATOR_EMAILS"] = "ops@agency.example";
const OLIVE = "olive-cafe", OLIVE_MAIL = "boss@olive.example";
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W, seeded: Awaited<ReturnType<typeof seedThread>>;
let olive: Seat;
let siteReport: Awaited<ReturnType<typeof seedSiteLive>>;

const call = async (method: string, path: string, token: string,
  body?: unknown) => {
  const r = await handleApi(new Request(`http://x/marketing/api/v1${path}`,
    { method, headers: { authorization: `Bearer ${token}`,
      "x-forwarded-for": "10.2.0.1", ...(body ? { "content-type":
        "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}) }),
  path.split("/").filter(Boolean));
  return { status: r.status, body: await r.json() as any };
};
async function tokenFor(email: string) {
  const open = (p: string, b: unknown) => handleApi(new Request(
    `http://x/marketing/api/v1${p}`, { method: "POST", headers: {
      "content-type": "application/json", "x-forwarded-for": "10.2.0.9" },
    body: JSON.stringify(b) }), p.split("/").filter(Boolean));
  await open("/auth/code", { email });
  const t = await (await open("/auth/token", { email, device: "phone",
    code: scriptedCode(email)! })).json() as any;
  return t.accessToken as string;
}

beforeAll(async () => {
  w = await jobWorld();
  // the zip leaves only for an order on file (4qh): one with no pictures
  const orders = fs.mkdtempSync(nodePath.join(os.tmpdir(), "zip-orders-"));
  fs.mkdirSync(nodePath.join(orders, CLIENT));
  fs.writeFileSync(nodePath.join(orders, CLIENT, "order.json"), "{}");
  process.env["MARKETING_ORDERS_DIR"] = orders;
  setChatPeople({ agent: async () => ({ say: "Thank you, tell me more." }),
    reviewer: noChatReviewer, watch: { notify: async () => {},
      read: async () => ({ ok: true, lost: false, reason: "",
      words: "I have read it and it may go." }) } });
  setAdjustAgent(async () => ({ say: "I will make it larger. Shall I?" }));
  seeded = await seedThread(w, { build: true });
  siteReport = await seedSiteLive(w, seeded.later);
  const s = w.kit.ports.store, at = new Date().toISOString();
  await s.create("operator-own", "client-number", { client:
    "operator-own", n: 13, owner: OLIVE, at });
  await s.create(OLIVE, "client-file", { client: OLIVE,
    number: "C-0013", strict: true, createdAt: at });
  await s.create(OLIVE, "signup-account", { client: OLIVE,
    business: "Olive Cafe", email: OLIVE_MAIL, mobile: "+971500000002",
    createdAt: at });
  olive = (await seatOfAccess(await tokenFor(OLIVE_MAIL)))!.seat;
}, 120_000);
afterAll(async () => {
  delete process.env["MARKETING_ORDERS_DIR"];
  await w?.kit.close();
});

describe("the thread over the flow's records", () => {
  it("holds the chat, delivery, reminder, notice and adjust turns",
    async () => {
      const r = await threadOf(w.owner, CLIENT);
      expect(r.ok).toBe(true);
      const t = r.ok ? r.value : null!;
      const kinds = new Set(t.entries.map((e) => e.kind));
      expect(kinds).toEqual(new Set(["intake", "delivery", "reminder",
        "adjust", "site-live"]));
      const at = t.entries.map((e) => e.at);
      expect(at).toEqual([...at].sort());
      const rem = t.entries.find((e) => e.kind === "reminder")!;
      expect(rem.text.en).toContain("30 days");
      expectServedArabic(rem.text);
      // the scheduler's own note, once, though a /sent copy is filed
      expect(siteReport.clients[0]?.live[0]).toMatchObject({
        ran: true, passed: true });
      const live = t.entries.filter((e) => e.kind === "site-live");
      expect(live).toHaveLength(1);
      expect(live[0]!.text.en).toContain("kestrelbakery.ae");
      expectServedArabic(live[0]!.text);
      expect(t.entries.filter((e) => e.kind === "delivery")).toHaveLength(1);
      expect(t.entries.find((e) => e.kind === "delivery")!.download)
        .toMatchObject({ version: 1, of: "website",
          sha256: seeded.delivery.sha256 });
    });
  it("counts unread, and opening the thread reads it", async () => {
    const before = await threadOf(w.owner, CLIENT);
    const n = before.ok ? before.value.unread : -1;
    expect(n).toBeGreaterThanOrEqual(3);
    const m = await markThreadRead(w.owner, CLIENT);
    expect(m.ok && m.value.marked).toBeGreaterThanOrEqual(3);
    const after = await threadOf(w.owner, CLIENT);
    const left = after.ok ? after.value.entries.filter((e) =>
      e.unread && e.kind !== "intake" && e.kind !== "adjust") : [1];
    expect(left).toEqual([]);
  });
  it("shows another client nothing of it", async () => {
    const r = await threadOf(olive, OLIVE);
    expect(r.ok && r.value.entries).toEqual([]);
    const cross = await threadOf(olive, CLIENT);
    expect(cross.ok).toBe(false);
    expect((await threadOf(w.operator, CLIENT)).ok).toBe(false);
  });
});

describe("replies where a reply is allowed", () => {
  it("the open intake chat takes one; the adjust chat is refused then",
    async () => {
      const t = await threadOf(w.owner, CLIENT);
      expect(t.ok && t.value.reply).toEqual({ chat: "intake", job: null });
      const no = await threadSay(w.owner, CLIENT, { chat: "adjust",
        job: w.job }, "Larger phone number, please.");
      expect(no).toMatchObject({ ok: false, code: "not-open" });
      const ok = await threadSay(w.owner, CLIENT, { chat: "intake" },
        "We sell bread and cakes.");
      expect(ok.ok).toBe(true);
      // the words went through the desk: kept before the agent ran
      const held = await (await deskRecords()).get<Talk>(DESK,
        talkKey(CLIENT, "website"));
      expect(held?.said.map((m) => m.state)).toEqual(["done"]);
      const after = await threadOf(w.owner, CLIENT);
      expect(after.ok && after.value.entries.some((e) =>
        e.kind === "intake" && e.text.en === "We sell bread and cakes."))
        .toBe(true);
    });
  it("once the chat is handed over, the adjust chat takes it", async () => {
    const s = w.kit.ports.store;
    const g = await s.get(CLIENT, "intake-chat", CLIENT);
    if (!g.ok) throw new Error("no chat");
    const put = await s.replace(CLIENT, "intake-chat",
      { ...g.record, status: "handed-over" }, g.version);
    expect(put.ok).toBe(true);
    const t = await threadOf(w.owner, CLIENT);
    expect(t.ok && t.value.reply).toEqual({ chat: "adjust", job: w.job });
    expect(await threadSay(w.owner, CLIENT, { chat: "intake" }, "hello"))
      .toMatchObject({ ok: false, code: "not-open" });
    expect(await threadSay(w.owner, CLIENT, { chat: "adjust",
      job: "C-9999-J001" }, "hello")).toMatchObject({ ok: false });
    const ok = await threadSay(w.owner, CLIENT, { chat: "adjust",
      job: w.job }, "Please make the logo bigger.");
    expect(ok).toMatchObject({ ok: true });
  });
  it("another client cannot reply into this one's chat", async () => {
    const r = await threadSay(olive, CLIENT, { chat: "adjust",
      job: w.job }, "hi");
    expect(r.ok).toBe(false);
  });
});

describe("the API over the same data", () => {
  it("GET /messages gives the thread; POST replies; /read reads",
    async () => {
      const token = await tokenFor("owner@kestrel.example");
      const g = await call("GET", "/messages", token);
      expect(g.status).toBe(200);
      const route = ROUTES.find((r) => r.id === "messages")!;
      expect(route.response.safeParse(g.body).success).toBe(true);
      expect(g.body.entries.length).toBeGreaterThan(5);
      expect(g.body.reply).toEqual({ chat: "adjust", job: w.job });
      const p = await call("POST", "/messages", token,
        { text: "One more thing, please." });
      expect(p.status).toBe(200);
      const bad = await call("POST", "/messages", token, { text: " " });
      expect(bad.status).toBe(400);
      const rd = await call("POST", "/messages/read", token);
      expect(rd.status).toBe(200);
      expect(rd.body.ok).toBe(true);
    });
  it("refuses a reply where no chat takes one", async () => {
    const token = await tokenFor(OLIVE_MAIL);
    const p = await call("POST", "/messages", token, { text: "Hello" });
    expect(p.status).toBe(409);
    const g = await call("GET", "/messages", token);
    expect(g.body).toMatchObject({ entries: [], reply: null, unread: 0 });
  });
});

describe("the zip for the mobile app, by bearer token", () => {
  const get = async (token: string | null, job = w?.job) => {
    const r = await download(new Request("http://x/d", { headers: token
      ? { authorization: `Bearer ${token}` } : {} }),
    { params: Promise.resolve({ job: job!, version: "1" }) });
    return { status: r.status, type: r.headers.get("content-type"),
      bytes: Buffer.from(await r.arrayBuffer()) };
  };
  it("gives the owner the zip whole", async () => {
    const r = await get(await tokenFor("owner@kestrel.example"));
    expect(r.status).toBe(200);
    expect(r.type).toBe("application/zip");
    expect(createHash("sha256").update(r.bytes).digest("hex"))
      .toBe(seeded.delivery.sha256);
  });
  it("refuses another client, no token and a made-up token", async () => {
    expect((await get(await tokenFor(OLIVE_MAIL))).status).toBe(404);
    expect((await get(null)).status).toBe(401);
    expect((await get("mfa_nope")).status).toBe(401);
  });
});

describe("the delivered zip", () => {
  it("is given to the client it was delivered to, whole", async () => {
    const r = await zipOf(w.owner, CLIENT, w.job, 1);
    expect(r.ok).toBe(true);
    const bytes = r.ok ? r.value.bytes : new Uint8Array();
    expect(createHash("sha256").update(bytes).digest("hex"))
      .toBe(seeded.delivery.sha256);
    expect(Buffer.from(bytes).subarray(0, 2).toString()).toBe("PK");
    expect((await zipOf(w.member, CLIENT, w.job, 1)).ok).toBe(true);
  });
  it("is refused to another client, by name or by seat", async () => {
    expect((await zipOf(olive, CLIENT, w.job, 1)).ok).toBe(false);
    // her own client: the job number finds nothing under it
    expect((await zipOf(olive, OLIVE, w.job, 1)).ok).toBe(false);
    expect((await zipOf(w.operator, CLIENT, w.job, 1)).ok).toBe(false);
  });
  it("finds nothing for a version or a job that is not there",
    async () => {
      expect((await zipOf(w.owner, CLIENT, w.job, 2)).ok).toBe(false);
      expect((await zipOf(w.owner, CLIENT, "C-9999-J001", 1)).ok)
        .toBe(false);
    });
  it("is refused when the job cannot be read to hold the release",
    async () => {
      const store = w.kit.ports.store;
      const real = store.get.bind(store) as (...a: unknown[]) => unknown;
      const spy = vi.spyOn(store, "get").mockImplementation((async (
        ...a: unknown[]) => (a[1] === "job" ? { ok: false,
        code: "unavailable", message: "down" } : real(...a))) as never);
      const r = await zipOf(w.owner, CLIENT, w.job, 1);
      spy.mockRestore();
      expect(r).toMatchObject({ ok: false, code: "final-check" });
    });
  it("is refused when the kept bytes no longer match the record",
    async () => {
      await w.kit.ports.store.create(CLIENT, "job-delivery", {
        ...seeded.delivery, version: 2, stored: keepZip(CLIENT,
          Buffer.from("not the zip")) });
      const r = await zipOf(w.owner, CLIENT, w.job, 2);
      expect(r).toMatchObject({ ok: false, code: "damaged" });
    });
});

describe("ninety thousand characters in a chat", () => {
  const long = "we bake sourdough. ".repeat(4_800).trim();
  /** A long reply stands as several turns: joined, spaces apart. */
  const kept = async (mark: string) => {
    const r = await threadOf(w.owner, CLIENT);
    const mine = r.ok ? r.value.entries.filter((e) => e.from === "you")
      .map((e) => String(e.text.en)).join("") : "";
    const bare = (t: string) => t.replace(/\s+/g, "");
    return bare(mine).includes(bare(mark + long));
  };
  it("is kept whole in the adjust chat", async () => {
    const r = await threadSay(w.owner, CLIENT, { chat: "adjust",
      job: w.job }, `adjust: ${long}`);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(await kept("adjust: ")).toBe(true);
  });
  it("past the guard is kept whole, in numbered parts", async () => {
    const past = "warmer ".repeat(20_000).trim();
    const f = new FormData();
    f.set("words", past);
    const r = await jobAct(w.owner, CLIENT, w.job, "adjustSay", f);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "adjust-chat", w.job);
    const mine = (g.ok ? g.record.turns : [])
      .filter((t) => t.from === "client" && t.text.includes("warmer"));
    const last = mine.filter((t) => /^\[part \d+ of/.test(t.text));
    expect(last[0]!.text).toMatch(/^\[part 1 of \d+\] /);
    expect(last.map((t) => t.text.replace(/^\[[^\]]*\] /, "")).join("")
      .replace(/\s+/g, "")).toBe(past.replace(/\s+/g, ""));
  });
  it.each([["the thread", "adjust"], ["the API", "api"]])(
    "takes words past the guard from %s, refused nowhere (5dp)",
    async (_, road) => {
      const past = `${road}: ${"cooler ".repeat(20_000)}`.trim();
      const r = road === "api"
        ? (await call("POST", "/messages",
          await tokenFor("owner@kestrel.example"), { text: past })).status
        : (await threadSay(w.owner, CLIENT, { chat: "adjust", job: w.job },
          past)).ok;
      expect(r).toBe(road === "api" ? 200 : true);
      expect(await kept("")).toBeDefined();
      const t = await threadOf(w.owner, CLIENT);
      const mine = (t.ok ? t.value.entries : []).filter((e) =>
        e.from === "you").map((e) => String(e.text.en)).join(" ");
      expect(mine.match(/cooler/g)!.length).toBeGreaterThanOrEqual(20_000);
    });
  it("takes files with a note past the guard (5dp)", async () => {
    const r = await postFiles(w.owner as never, `adjust:${w.job}`, {
      id: "big-note",
      text: "cooler ".repeat(20_000).trim() },
    [{ name: "note.txt", bytes: new TextEncoder().encode("opening hours") }]);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  });
  it("is kept whole when sent through the API", async () => {
    const token = await tokenFor("owner@kestrel.example");
    const p = await call("POST", "/messages", token,
      { text: `api: ${long}` });
    expect(p.status, JSON.stringify(p.body)).toBe(200);
    // the upload above may still be answering: words sent meanwhile wait
    // their turn beside the chat, and join it when that run ends
    await vi.waitFor(async () =>
      expect(await kept("api: ")).toBe(true), { timeout: 20_000 });
    // the file sent just before reached the adjust chat by name
    const g = await w.kit.ports.store.get(CLIENT, "adjust-chat", w.job);
    expect(g.ok && g.record.turns.some((t) =>
      t.text.includes("note.txt"))).toBe(true);
  });
  it("is listed by the API while it still waits its turn", async () => {
    const token = await tokenFor("owner@kestrel.example");
    const later = () => {
      let resolve = () => {};
      const promise = new Promise<void>((r) => { resolve = r; });
      return { promise, resolve };
    };
    const gate = later();
    const running = later();
    setAdjustAgent(async () => {
      running.resolve();
      await gate.promise;
      return { say: "I will make it larger. Shall I?" };
    });
    const first = call("POST", "/messages", token,
      { text: "Please make the heading warmer." });
    await running.promise;
    const second = "Please make the logo a little bigger too.";
    await call("POST", "/messages", token, { text: second });
    const got = await call("GET", "/messages", token);
    gate.resolve();
    await first;
    expect(got.status, JSON.stringify(got.body)).toBe(200);
    const listed = (r: { body: any }) => r.body.entries.filter(
      (e: any) => e.text.en === second).length;
    expect(listed(got)).toBe(1);
    // once answered it is in the record, and still listed once
    const after = await call("GET", "/messages", token);
    expect(listed(after)).toBe(1);
  });
  it("is kept whole in the intake chat", async () => {
    const st = w.kit.ports.store;
    const g = await st.get(CLIENT, "intake-chat", CLIENT);
    if (!g.ok) throw new Error("no chat");
    await st.replace(CLIENT, "intake-chat",
      { ...g.record, status: "open" }, g.version);
    const r = await threadSay(w.owner, CLIENT, { chat: "intake" },
      `intake: ${long}`);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(await kept("intake: ")).toBe(true);
  });
});
