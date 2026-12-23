import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { marketingClientArabicShown } from "@payroll/contract";
import { prerender } from "react-dom/static";
import { describe, expect, it } from "vitest";
import { Bell } from "../src/components/client/bell";
import { NotifyOptIn } from "../src/components/client/notify-optin";
import { KINDS, kindOfReason, notificationFor, uiWords }
  from "../src/lib/notify-words";
import { doublePort, gulfHour, notify, offPort, quietAt, releaseHeld }
  from "../src/server/notify-port";
import { notifyStore, subId, type WebSub }
  from "../src/server/notify-store";
import { notifyApiPorts } from "../src/server/notify-api";
import { fresh, vapidOf } from "../src/server/vapid";

// LEDGER 4qu, 4qv: the client app tells the client when something
// needs them or is ready. Nothing here reaches a real device.
const PUBLIC = path.resolve(import.meta.dirname, "../public");
const at = (iso: string) => new Date(iso);
const sub = (client: string, n: number, lang: "en" | "ar" = "en"):
WebSub => ({ id: subId(client, `https://push.test/${n}`), client,
  user: `u-${client}`, lang, createdAt: "2026-12-20T00:00:00Z",
  kind: "web", endpoint: `https://push.test/${n}`,
  keys: { p256dh: "p".repeat(20), auth: "a".repeat(20) } });

// 4me: the Arabic of the notices is shown once its group has its gate
// record; until then the client reads the English in its place.
const SHOWN = marketingClientArabicShown("notices");
const LETTERS = /[\u0600-\u06FF]/;

describe("the words, in English and Arabic", () => {
  for (const kind of KINDS) {
    it(`${kind}: both languages, plain, with a link in the app`, () => {
      const en = notificationFor(kind, "en", { base: "/marketing" });
      const ar = notificationFor(kind, "ar", { base: "/marketing" });
      expect(en.title.length).toBeGreaterThan(5);
      expect(LETTERS.test(ar.title)).toBe(SHOWN);
      expect(LETTERS.test(ar.body)).toBe(SHOWN);
      expect(ar.title === en.title).toBe(!SHOWN);
      expect(en.url).toMatch(/^\/marketing\/client/);
      expect(ar.url).toBe(en.url);
      const all = JSON.stringify([en, ar, uiWords("en"), uiWords("ar")]);
      expect(all).not.toMatch(/\bAI\b|artificial|GPT|model/i);
    });
  }
  it("covers the nine things the client is told", () => {
    expect([...KINDS].sort()).toEqual(["brief-to-approve",
      "concepts-ready", "issue-asked", "new-message", "question-waiting",
      "reminder", "round-done", "site-delivered", "site-live"]);
  });
  it("a reference keeps two of a kind apart", () => {
    expect(notificationFor("round-done", "en", { ref: "J-1" }).tag)
      .toBe("round-done:J-1");
    expect(notificationFor("round-done", "en").tag).toBe("round-done");
  });
  it("sends concepts to the job's own page", () => {
    expect(notificationFor("concepts-ready", "en",
      { base: "/m", ref: "j-0001" }).url)
      .toBe("/m/client/job/j-0001/concepts");
  });
  it("maps a queued message's reason to what the client is told", () => {
    const k = kindOfReason;
    expect(k("delivery")).toBe("site-delivered");
    expect(k("site-live")).toBe("site-live");
    expect(k("ask-issue")).toBe("issue-asked");
    for (const r of ["client-reminder", "reminder-30", "reminder-90",
      "site-waiting"]) expect(k(r)).toBe("reminder");
    expect(k("order-closed")).toBe("new-message");
    expect(k("anything-else")).toBe("new-message");
  });
});

describe("quiet hours, 22:00 to 08:00 Gulf time", () => {
  it("reads the Gulf hour: four ahead of UTC", () => {
    expect(gulfHour(at("2026-12-20T18:00:00Z"))).toBe(22);
    expect(gulfHour(at("2026-12-20T20:30:00Z"))).toBe(0);
  });
  it("is quiet from 22:00 up to 08:00, and not otherwise", () => {
    const q = (z: string) => quietAt(at(z));
    expect(q("2026-12-20T17:59:00Z")).toBe(false); // 21:59
    expect(q("2026-12-20T18:00:00Z")).toBe(true); // 22:00
    expect(q("2026-12-20T23:00:00Z")).toBe(true); // 03:00
    expect(q("2026-12-21T03:59:00Z")).toBe(true); // 07:59
    expect(q("2026-12-21T04:00:00Z")).toBe(false); // 08:00
    expect(q("2026-12-21T08:00:00Z")).toBe(false); // noon
  });
  const world = (now: string) => {
    const store = notifyStore();
    const port = doublePort();
    let clock = at(now);
    return { store, port, set: (z: string) => { clock = at(z); },
      d: { store, port, now: () => clock } };
  };
  it("holds a push at night, shows it in the bell, sends at 08:00",
    async () => {
      const w = world("2026-12-20T20:00:00Z"); // 00:00 Gulf
      await w.store.addSub(sub("a", 1));
      const o = await notify(w.d, { client: "a", kind: "concepts-ready" });
      expect(o).toMatchObject({ held: true, pushed: 0 });
      expect(w.port.sent).toHaveLength(0);
      expect((await w.store.inboxOf("a"))).toHaveLength(1);
      w.set("2026-12-21T03:00:00Z"); // 07:00: still quiet
      expect(await releaseHeld(w.d)).toBe(0);
      w.set("2026-12-21T04:00:00Z"); // 08:00
      expect(await releaseHeld(w.d)).toBe(1);
      expect(w.port.sent).toHaveLength(1);
      expect(await releaseHeld(w.d)).toBe(0); // sent once only
    });
  it("lets the urgent one through at night", async () => {
    const w = world("2026-12-20T20:00:00Z");
    await w.store.addSub(sub("a", 1));
    const o = await notify(w.d, { client: "a", kind: "site-live" });
    expect(o).toMatchObject({ held: false, pushed: 1 });
  });
  it("sends everything by day", async () => {
    const w = world("2026-12-20T08:00:00Z");
    await w.store.addSub(sub("a", 1));
    for (const kind of KINDS) {
      expect((await notify(w.d, { client: "a", kind })).held).toBe(false);
    }
    expect(w.port.sent).toHaveLength(KINDS.length);
  });
});

describe("who is told, and in which language", () => {
  const day = () => at("2026-12-20T08:00:00Z");
  it("tells only the client's own devices, each in its language",
    async () => {
      const store = notifyStore(), port = doublePort();
      await store.addSub(sub("a", 1, "en"));
      await store.addSub(sub("a", 2, "ar"));
      await store.addSub(sub("b", 3, "en"));
      await notify({ store, port, now: day },
        { client: "a", kind: "question-waiting" });
      expect(port.sent.map((s) => s.to).sort())
        .toEqual(["https://push.test/1", "https://push.test/2"]);
      const ar = port.sent.find((s) => s.to.endsWith("/2"))!.payload;
      expect(LETTERS.test(ar.title)).toBe(SHOWN);
      expect(ar.kind).toBe("question-waiting");
      expect(await store.inboxOf("b")).toEqual([]);
    });
  it("drops a device the browser says is gone", async () => {
    const store = notifyStore(), port = doublePort(["https://push.test/1"]);
    await store.addSub(sub("a", 1)); await store.addSub(sub("a", 2));
    const o = await notify({ store, port, now: day },
      { client: "a", kind: "reminder" });
    expect(o.pushed).toBe(1);
    expect((await store.subsOf("a")).map((s) => s.id))
      .toEqual([subId("a", "https://push.test/2")]);
  });
  it("counts unread, and marks them read for that client only",
    async () => {
      const store = notifyStore(), port = doublePort();
      await notify({ store, port, now: day },
        { client: "a", kind: "round-done", ref: "J-1" });
      await notify({ store, port, now: day },
        { client: "b", kind: "site-live" });
      expect(await store.markRead("a")).toBe(1);
      expect((await store.inboxOf("a"))[0]!.read).toBe(true);
      expect((await store.inboxOf("b"))[0]!.read).toBe(false);
    });
  it("keeps a phone's token for later and pushes nothing to it",
    async () => {
      const store = notifyStore(), port = doublePort();
      const ports = notifyApiPorts(() => store);
      const seat = { session: "s", signer: { userId: "u", name: "N",
        role: "client-owner" }, client: "a", reader: "client" as const };
      await ports.pushSave(seat, "a", { kind: "mobile", lang: "en",
        platform: "ios", token: "t".repeat(30) });
      await notify({ store, port, now: day },
        { client: "a", kind: "reminder" });
      expect(port.sent).toEqual([]);
      expect(await store.subsOf("a")).toHaveLength(1);
    });
});

describe("a device is kept only for the seat's own client", () => {
  const seat = (client: string) => ({ session: "s", signer: { userId:
    `u-${client}`, name: "N", role: "client-owner" }, client,
  reader: "client" as const });
  const web = { kind: "web" as const, lang: "en" as const,
    endpoint: "https://push.test/x", keys: { p256dh: "p".repeat(20),
      auth: "a".repeat(20) } };
  it("saves under the seat's client, the same endpoint under another is"
    + " another device", async () => {
    const store = notifyStore();
    const p = notifyApiPorts(() => store);
    const a = await p.pushSave(seat("a"), "a", web);
    const b = await p.pushSave(seat("b"), "b", web);
    expect(a.ok && b.ok && a.value.id !== b.value.id).toBe(true);
    expect(await store.subsOf("a")).toHaveLength(1);
    expect((await store.subsOf("a"))[0]!.user).toBe("u-a");
    expect(await store.subsOf("b")).toHaveLength(1);
  });
  it("saving twice keeps one device", async () => {
    const store = notifyStore();
    const p = notifyApiPorts(() => store);
    await p.pushSave(seat("a"), "a", web);
    await p.pushSave(seat("a"), "a", web);
    expect(await store.subsOf("a")).toHaveLength(1);
  });
  it("another client cannot remove it", async () => {
    const store = notifyStore();
    const p = notifyApiPorts(() => store);
    const a = await p.pushSave(seat("a"), "a", web);
    const id = a.ok ? a.value.id : "";
    expect(await p.pushRemove(seat("b"), "b", id))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(await store.subsOf("a")).toHaveLength(1);
    expect((await p.pushRemove(seat("a"), "a", id)).ok).toBe(true);
    expect(await store.subsOf("a")).toHaveLength(0);
  });
});

describe("the signing keys", () => {
  it("come from VAPID_* in the environment, and nowhere else", () => {
    const k = fresh();
    expect(vapidOf({ VAPID_PUBLIC_KEY: k.publicKey,
      VAPID_PRIVATE_KEY: k.privateKey, VAPID_SUBJECT: "https://x.test" }))
      .toEqual({ publicKey: k.publicKey, privateKey: k.privateKey,
        subject: "https://x.test" });
  });
  it("are never made up: without them push is off", () => {
    expect(vapidOf({})).toBeNull();
    expect(vapidOf({ NODE_ENV: "development" })).toBeNull();
    expect(vapidOf({ VAPID_PUBLIC_KEY: "a", VAPID_PRIVATE_KEY: "b" }))
      .toBeNull();
  });
  it("with push off the bell still fills and nothing is sent", async () => {
    const store = notifyStore();
    await store.addSub(sub("a", 1));
    const o = await notify({ store, port: offPort,
      now: () => at("2026-12-20T08:00:00Z") },
    { client: "a", kind: "reminder" });
    expect(o.pushed).toBe(0);
    expect(await store.inboxOf("a")).toHaveLength(1);
    expect(await store.subsOf("a")).toHaveLength(1);
  });
});

/** Runs sw.js with stubs; gives the listeners and what was shown. */
function sw(scope = "https://mubinflow.ae/marketing/") {
  const on: Record<string, (e: unknown) => void> = {};
  const shown: { title: string; o: Record<string, any> }[] = [];
  const opened: string[] = [], navigated: string[] = [];
  const windows: any[] = [];
  const self: Record<string, unknown> = {
    registration: { scope, showNotification: (title: string,
      o: Record<string, any>) => { shown.push({ title, o });
      return Promise.resolve(); } },
    location: { origin: new URL(scope).origin },
    addEventListener: (n: string, f: (e: unknown) => void) => {
      on[n] = f; },
    clients: { matchAll: () => Promise.resolve(windows),
      openWindow: (u: string) => {
        opened.push(u); return Promise.resolve();
      } },
  };
  vm.runInNewContext(readFileSync(path.join(PUBLIC, "sw.js"), "utf8"),
    { URL, Promise, self, ...self, caches: {}, fetch: () => 0 });
  const run = async (name: string, e: Record<string, unknown>) => {
    let p: Promise<unknown> = Promise.resolve();
    on[name]!({ ...e, waitUntil: (x: Promise<unknown>) => { p = x; } });
    await p;
  };
  return { shown, opened, navigated, windows, run };
}
const pushOf = (d: unknown) => ({ data: { json: () => d, text: () => "" } });

describe("the service worker's push handling", () => {
  it("shows the title, body, tag and language of a push", async () => {
    const w = sw();
    await w.run("push", pushOf({ title: "Your concepts are ready",
      body: "Pick one.", url: "/marketing/client/waiting",
      tag: "concepts-ready", lang: "ar" }));
    expect(w.shown).toHaveLength(1);
    expect(w.shown[0]!.title).toBe("Your concepts are ready");
    expect(w.shown[0]!.o).toMatchObject({ body: "Pick one.",
      tag: "concepts-ready", dir: "rtl", lang: "ar",
      data: { url: "https://mubinflow.ae/marketing/client/waiting" } });
  });
  it("still shows something when the push has no usable data",
    async () => {
      const w = sw();
      await w.run("push", { data: { json: () => { throw new Error("x"); },
        text: () => "plain words" } });
      await w.run("push", {});
      expect(w.shown.map((s) => s.title)).toEqual(["MubinFlow",
        "MubinFlow"]);
      expect(w.shown[0]!.o.body).toBe("plain words");
    });
  it("opens the app at the link when the notification is tapped",
    async () => {
      const w = sw();
      let closed = false;
      await w.run("notificationclick", { notification: { close: () => {
        closed = true; }, data: { url:
        "https://mubinflow.ae/marketing/client/questions" } } });
      expect(closed).toBe(true);
      expect(w.opened).toEqual([
        "https://mubinflow.ae/marketing/client/questions"]);
    });
  it("uses a window that is already open", async () => {
    const w = sw();
    const focused: string[] = [];
    w.windows.push({ url: "https://mubinflow.ae/marketing/client",
      focus: () => Promise.resolve(), navigate: (u: string) => {
        focused.push(u); return Promise.resolve({ focus: () => 0 }); } });
    await w.run("notificationclick", { notification: { close: () => 0,
      data: { url: "https://mubinflow.ae/marketing/client/orders" } } });
    expect(focused).toEqual(["https://mubinflow.ae/marketing/client/orders"]);
    expect(w.opened).toEqual([]);
  });
  it("never follows a link out of the app", async () => {
    const w = sw();
    for (const url of ["https://evil.example/x", "//evil.example",
      "/elsewhere", "javascript:alert(1)"]) {
      await w.run("push", pushOf({ title: "t", url }));
    }
    expect(w.shown.map((s) => s.o.data.url)).toEqual(
      Array(4).fill("https://mubinflow.ae/marketing/"));
  });
});

const html = async (el: React.ReactElement) =>
  new Response((await prerender(el)).prelude).text();

describe("the bell and the opt-in render", () => {
  it("the bell says how many are unread, in the person's language",
    async () => {
      const item = { id: "1", kind: "reminder", title: "t", body: "b",
        url: "/x", at: "2026-12-20T08:00:00Z", read: false };
      const en = await html(<Bell lang="en"
        initial={{ unread: 3, items: [item] }} />);
      expect(en).toContain('aria-label="Notifications, 3 unread"');
      const ar = await html(<Bell lang="ar"
        initial={{ unread: 12, items: [] }} />);
      expect(ar).toContain(SHOWN ? "12 غير مقروء" : "12 unread");
      expect(ar).toContain("9+");
    });
  it("the opt-in asks nothing until pressed (it renders empty first)",
    async () => {
      expect(await html(<NotifyOptIn lang="en" />)).not.toContain("button");
    });
});
