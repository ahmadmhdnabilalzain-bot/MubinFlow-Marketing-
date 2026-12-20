import { describe, expect, it, vi } from "vitest";
import { createClient, memoryStore, secureStoreAdapter, type SecureStoreLike,
  type StoredTokens } from "../src";
import { BASE, setup, signedIn } from "./helpers";

const MIN = 60_000;

describe("sign-in by e-mailed code", () => {
  it("asks for a code, swaps it, and calls with the bearer", async () => {
    const { client, api } = setup({ deviceName: "Sara's phone" });
    expect(await client.isSignedIn()).toBe(false);
    const sent = await client.requestCode("owner@olive.example");
    expect(sent).toEqual({ ok: true, value: { ok: true,
      devCode: "123456" } });
    const bad = await client.verifyCode("owner@olive.example", "000000");
    expect(bad.ok === false && bad.error.kind).toBe("unauthenticated");
    expect(await client.isSignedIn()).toBe(false);
    const r = await client.verifyCode("owner@olive.example", "123456");
    expect(r.ok && r.value.device).toMatch(/^dev_/);
    expect(JSON.stringify(r)).not.toMatch(/mfa_|mfr_/); // no secrets out
    const me = await client.me();
    expect(me.ok && me.value.business).toBe("Olive Cafe");
    expect(api.seen.at(-1)!.headers.get("authorization"))
      .toMatch(/^Bearer mfa_/);
    expect(api.seen.find((s) => s.path === "/auth/token")!.body)
      .toMatchObject({ device: "Sara's phone" });
  });
  it("answers signed-out calls without a request", async () => {
    const { client, api } = setup();
    const r = await client.me();
    expect(r.ok === false && r.error.kind).toBe("unauthenticated");
    expect(api.seen).toEqual([]);
  });
});

describe("refresh", () => {
  it("renews before the access token ends, and rotates the pair", async () => {
    const { client, api, clock } = await signedIn();
    const first = api.devices.values().next().value!.refresh;
    clock.now += 14.8 * MIN; // inside the 30 second margin
    expect((await client.me()).ok).toBe(true);
    expect(api.refreshes).toBe(1);
    expect(api.devices.values().next().value!.refresh).not.toBe(first);
    expect(api.seen.map((s) => s.path)).toContain("/auth/refresh");
  });
  it("renews and retries once when the server says 401", async () => {
    const { client, api } = await signedIn();
    api.access.clear(); // the server forgot the access token
    expect((await client.orders()).ok).toBe(true);
    expect(api.refreshes).toBe(1);
  });
  it("runs one refresh at a time (single-flight)", async () => {
    const { client, api, clock } = await signedIn();
    clock.now += 16 * MIN;
    const all = await Promise.all([client.me(), client.home(),
      client.orders(), client.accounts(), client.notes(), client.me()]);
    expect(all.every((r) => r.ok)).toBe(true);
    expect(api.refreshes).toBe(1);
    expect([...api.devices.values()][0]!.alive).toBe(true);
  });
  it("shares one refresh across calls that all got a 401", async () => {
    const { client, api } = await signedIn();
    api.access.clear();
    const all = await Promise.all([client.me(), client.home(),
      client.orders(), client.notes()]);
    expect(all.every((r) => r.ok)).toBe(true);
    expect(api.refreshes).toBe(1);
  });
  it("a replayed refresh token ends the device and signs out", async () => {
    const { client, api, clock } = await signedIn();
    const events: string[] = [];
    client.onAuthChange((e) => events.push(e));
    const stolen = api.devices.values().next().value!.refresh;
    clock.now += 16 * MIN;
    expect((await client.me()).ok).toBe(true); // rotated: `stolen` spent
    const dev = [...api.devices.values()][0]!;
    expect((await api.replay(stolen)).status).toBe(401);
    expect(dev.alive).toBe(false); // the copy ended the whole device
    const r = await client.me();
    expect(r.ok === false && r.error.kind).toBe("unauthenticated");
    expect(await client.isSignedIn()).toBe(false);
    expect(events).toEqual(["signed-out"]);
  });
  it("signs out when the refresh token is refused", async () => {
    const { client, api } = await signedIn();
    const events: string[] = [];
    client.onAuthChange((e) => events.push(e));
    api.devices.values().next().value!.alive = false;
    api.access.clear();
    const r = await client.me();
    expect(r.ok === false && r.error.kind).toBe("unauthenticated");
    expect(await client.isSignedIn()).toBe(false);
    expect(events).toEqual(["signed-out"]);
  });
  it("keeps the tokens when a refresh fails for a passing reason",
    async () => {
      const { client, api, clock } = await signedIn();
      clock.now += 16 * MIN;
      api.inject.push({ id: "refresh", status: 503 });
      const r = await client.me();
      expect(r.ok === false && r.error.kind).toBe("unavailable");
      expect(await client.isSignedIn()).toBe(true);
      expect((await client.me()).ok).toBe(true); // the next try works
    });
  it("drops tokens whose refresh time has passed, no request",
    async () => {
      const { client, api, clock } = await signedIn();
      clock.now += 31 * 24 * 60 * MIN;
      api.seen.length = 0;
      const r = await client.me();
      expect(r.ok === false && r.error.kind).toBe("unauthenticated");
      expect(api.seen).toEqual([]);
      expect(await client.isSignedIn()).toBe(false);
    });
});

describe("revoke", () => {
  it("ends the device on the server and forgets the tokens", async () => {
    const { client, api } = await signedIn();
    const dev = [...api.devices.values()][0]!;
    const r = await client.signOut();
    expect(r.ok).toBe(true);
    expect(dev.alive).toBe(false);
    expect(await client.isSignedIn()).toBe(false);
    expect(api.seen.at(-1)!.path).toBe("/auth/revoke");
  });
  it("forgets the tokens even when the server cannot be reached",
    async () => {
      let offline = false;
      const s = await signedIn();
      const client = createClient({ baseUrl: BASE, store: s.store,
        now: () => s.clock.now, fetch: (u, i) => offline
          ? Promise.reject(new Error("offline")) : s.api.fetch(u, i) });
      offline = true;
      const r = await client.signOut();
      expect(r.ok === false && r.error.kind).toBe("network");
      expect(await client.isSignedIn()).toBe(false);
    });
  it("signs out one of my other devices", async () => {
    const { client, api } = await signedIn();
    const other = await (await api.fetch("http://x/marketing/api/v1/auth/token",
      { method: "POST", body: JSON.stringify({ email: "a@b.example",
        code: "123456", device: "tablet" }) })).json();
    const list = await client.devices();
    expect(list.ok && list.value.devices.length).toBe(2);
    expect((await client.endDevice(other.device)).ok).toBe(true);
    const gone = await client.endDevice(other.device);
    expect(gone.ok === false && gone.error.kind).toBe("not-found");
  });
});

describe("token stores", () => {
  it("keeps tokens in memory by default and can be swapped", async () => {
    const store = memoryStore();
    const { client } = await signedIn({ store });
    const t = await store.get();
    expect(t?.accessToken).toMatch(/^mfa_/);
    await store.clear();
    expect(await client.isSignedIn()).toBe(false);
  });
  it("works through a secure-store adapter (Expo SecureStore)",
    async () => {
      const disk = new Map<string, string>();
      const fake: SecureStoreLike = {
        getItemAsync: async (k) => disk.get(k) ?? null,
        setItemAsync: async (k, v) => { disk.set(k, v); },
        deleteItemAsync: async (k) => { disk.delete(k); } };
      const store = secureStoreAdapter(fake, "k");
      const { client, api, clock } = await signedIn({ store });
      expect(JSON.parse(disk.get("k")!).device).toMatch(/^dev_/);
      // a new app launch: a new client over the same storage
      const again = (await import("../src")).createClient({
        baseUrl: "http://x/marketing/api/v1", fetch: api.fetch,
        now: () => clock.now, store: secureStoreAdapter(fake, "k") });
      expect((await again.me()).ok).toBe(true);
      await client.signOut();
      expect(disk.size).toBe(0);
    });
  it("treats damaged stored text as signed out", async () => {
    const fake: SecureStoreLike = { getItemAsync: async () => "{oops",
      setItemAsync: async () => {}, deleteItemAsync: async () => {} };
    const t: StoredTokens | null = await secureStoreAdapter(fake).get();
    expect(t).toBeNull();
  });
});

describe("listeners", () => {
  it("tell the app about sign-in and sign-out, and never break a call",
    async () => {
      const { client } = setup();
      const bad = vi.fn(() => { throw new Error("listener bug"); });
      const seen: string[] = [];
      client.onAuthChange(bad);
      const off = client.onAuthChange((e) => seen.push(e));
      await client.verifyCode("a@b.example", "123456");
      await client.signOut();
      off();
      await client.verifyCode("a@b.example", "123456");
      expect(seen).toEqual(["signed-in", "signed-out"]);
      expect(bad).toHaveBeenCalled();
    });
});
