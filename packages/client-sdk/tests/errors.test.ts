import { describe, expect, it } from "vitest";
import { createClient } from "../src";
import { BASE, setup, signedIn } from "./helpers";

const kind = (r: { ok: boolean; error?: { kind: string } }) =>
  r.ok ? "ok" : r.error!.kind;

describe("errors are typed results", () => {
  it("404 for an order that is not mine", async () => {
    const { client } = await signedIn();
    const r = await client.order("missing");
    expect(r).toMatchObject({ ok: false, error: { kind: "not-found",
      status: 404, code: "not-found" } });
  });
  it("403 for the operator's seat", async () => {
    const s = setup({}, { role: "operator" });
    await s.client.verifyCode("ops@agency.example", "123456");
    const r = await s.client.me();
    expect(r).toMatchObject({ ok: false, error: { kind: "forbidden",
      status: 403, code: "wrong-role" } });
    expect(await s.client.isSignedIn()).toBe(true); // 403 is not a sign-out
  });
  it("409 when the service refuses a message", async () => {
    const { client } = await signedIn();
    const r = await client.reply("busy");
    expect(r).toMatchObject({ ok: false, error: { kind: "conflict" } });
  });
  it("400 for a body the schema refuses", async () => {
    const { client } = await signedIn();
    expect(kind(await client.answer({ "bad key!": "x" }))).toBe("bad-request");
  });
  it("429 carries retry-after seconds", async () => {
    const { client, api } = setup();
    api.inject.push({ id: "code", status: 429,
      headers: { "retry-after": "120" } });
    const r = await client.requestCode("a@b.example");
    expect(r).toMatchObject({ ok: false, error: { kind: "rate-limited",
      status: 429, retryAfterSeconds: 120 } });
  });
  it("429 reads an HTTP date, and has null when there is none", async () => {
    const { client, api, clock } = setup();
    const at = new Date(clock.now + 90_000).toUTCString();
    api.inject.push({ id: "code", status: 429,
      headers: { "retry-after": at } });
    const a = await client.requestCode("a@b.example");
    expect(a.ok === false && a.error.kind === "rate-limited"
      && a.error.retryAfterSeconds).toBe(90);
    api.inject.push({ id: "code", status: 429 });
    const b = await client.requestCode("a@b.example");
    expect(b.ok === false && b.error.kind === "rate-limited"
      && b.error.retryAfterSeconds).toBeNull();
  });
  it("503 means sign-in is unavailable", async () => {
    const { client, api } = setup();
    api.inject.push({ id: "code", status: 503 });
    expect(kind(await client.requestCode("a@b.example")))
      .toBe("unavailable");
  });
  it("a 500 is a server failure, a 418 is unexpected", async () => {
    const { client, api } = await signedIn();
    api.inject.push({ id: "home", status: 500 });
    api.inject.push({ id: "notes", status: 418 });
    expect(kind(await client.home())).toBe("server");
    expect(kind(await client.notes())).toBe("unexpected");
  });
  it("never throws: no connection, bad JSON, timeouts", async () => {
    const down = createClient({ baseUrl: BASE, fetch: () =>
      Promise.reject(new TypeError("Network request failed")) });
    const r = await down.requestCode("a@b.example");
    expect(r).toMatchObject({ ok: false, error: { kind: "network",
      status: null, message: "Network request failed" } });
    const html = createClient({ baseUrl: BASE, fetch: async () =>
      new Response("<html>", { status: 200 }) });
    expect(kind(await html.requestCode("a@b.example"))).toBe("unexpected");
    const slow = createClient({ baseUrl: BASE, timeoutMs: 5,
      fetch: (_u, i) => new Promise((_ok, no) => i.signal!
        .addEventListener("abort", () => no(new Error("aborted")))) });
    expect(await slow.requestCode("a@b.example")).toMatchObject({
      ok: false, error: { kind: "network", code: "timeout" } });
    const odd = createClient({ baseUrl: BASE, fetch: () => {
      throw "a bare string"; } });
    const o = await odd.requestCode("a@b.example");
    expect(o.ok === false && typeof o.error.message).toBe("string");
  });
  it("gives a store failure back as a result", async () => {
    const boom = { get: () => { throw new Error("keychain locked"); },
      set: () => {}, clear: () => {} };
    const c = createClient({ baseUrl: BASE, store: boom });
    expect(kind(await c.me())).toBe("unexpected");
  });
});

describe("language", () => {
  it("sends EN or AR on every request", async () => {
    for (const language of ["en", "ar"] as const) {
      const { client, api } = await signedIn({ language });
      await client.me();
      for (const s of api.seen) {
        expect(s.headers.get("accept-language")).toBe(language);
      }
    }
  });
  it("switches language for later requests, keeping the sign-in",
    async () => {
      const { client, api } = await signedIn({ language: "en" });
      client.setLanguage("ar");
      await client.thread();
      expect(api.seen.at(-1)!.headers.get("accept-language")).toBe("ar");
      expect(await client.isSignedIn()).toBe(true);
    });
  it("defaults to English", async () => {
    const { client, api } = setup();
    await client.requestCode("a@b.example");
    expect(api.seen[0]!.headers.get("accept-language")).toBe("en");
  });
});
