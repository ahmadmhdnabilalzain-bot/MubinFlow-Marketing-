// What a hostile or faulty answer, a failing vault or a wrong account
// must not be able to do.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { fetchHttp, withTimeout } from "../src";
import {
  CLIENT, consents, healthy, json, link, on, PAGES, rig,
} from "./kit";

const span = { platform: "instagram" as const, from: "2026-12-01",
  to: "2026-12-01" };

describe("sealed credentials", () => {
  it("a link that fails its schema forgets what it sealed", async () => {
    const r = rig();
    const gone: string[] = [];
    const f = r.host.ports.secrets.forget.bind(r.host.ports.secrets);
    (r.host.ports.secrets as any).forget = async (c: string, ref: string,
      cap: any) => { gone.push(ref); return f(c, ref, cap); };
    const l: any = await link(r, "instagram", {
      consents: [{ wording: "", givenAt: "no" }] });
    expect(l.ok).toBe(false);
    expect(gone).toHaveLength(1);
  });
  it("an unlink whose forget fails says so and leaves the link",
    async () => {
      const r = rig();
      await link(r);
      (r.host.ports.secrets as any).forget = async () => ({ ok: false,
        code: "not-found", message: "vault down" });
      const u: any = await r.connector.unlink(r.host.capabilities.link,
        CLIENT, "instagram");
      expect(u).toMatchObject({ ok: false });
      expect(u.message).toContain("could not be forgotten");
      const c: any = await r.host.ports.store.get(CLIENT, "connection",
        "instagram");
      expect(c.record.state).toBe("linked");
    });
});

describe("paging", () => {
  it("stops at 10 pages, empty data or a repeated cursor", async () => {
    let calls = 0;
    const r = rig([...healthy(), on("2001/insights", () =>
      json(200, { data: [] })), on("2001/media", () => {
      calls += 1;
      return json(200, { data: [{ id: String(3000 + calls),
        media_type: "IMAGE", timestamp: "2026-12-01T00:00:00+0000" }],
      paging: { next: "x", cursors: { after: `c${calls}` } } });
    }), on(/^30\d\d\/insights$/, () => json(200, { data: [] }))]);
    await link(r);
    await r.connector.readResults(CLIENT, span);
    expect(calls).toBe(10);
    let same = 0;
    const r2 = rig([...healthy(), on("2001/insights", () =>
      json(200, { data: [] })), on("2001/media", () => {
      same += 1;
      return json(200, { data: [{ id: "3001", media_type: "IMAGE",
        timestamp: "2026-12-01T00:00:00+0000" }],
      paging: { next: "x", cursors: { after: "same" } } });
    }), on(/^3001\/insights$/, () => json(200, { data: [] }))]);
    await link(r2);
    await r2.connector.readResults(CLIENT, span);
    expect(same).toBe(2);
  });
  it("public posts: max is capped and a repeated cursor ends it",
    async () => {
      let calls = 0;
      const r = rig([...healthy(), on("2001", () => {
        calls += 1;
        return json(200, { business_discovery: { media: { data: [{
          id: "9" + calls, media_type: "IMAGE", permalink:
          "https://x/p", timestamp: "2026-12-04T00:00:00+0000" }],
        paging: { cursors: { after: "same" } } } } });
      })]);
      await link(r);
      const p: any = await r.publicFigures.posts(CLIENT, { platform:
        "instagram", handle: "rival", since: "2026-01-01T00:00:00Z",
      max: 100000 });
      expect(p.ok).toBe(true);
      expect(calls).toBe(2);
      expect(p.complete).toBe(false);
    });
});

describe("what comes from Meta's answers", () => {
  it("an id that is not digits is never put in a request", async () => {
    const r = rig([...healthy(), on("2001/insights", () =>
      json(200, { data: [] })), on("2001/media", () => json(200,
      { data: [{ id: "1/../me", media_type: "IMAGE" }] }))]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.ok).toBe(true);
    expect(r.seen.some((c) => c.url.includes(".."))).toBe(false);
    expect(a.answer.data.posts).toEqual([]);
    const bad = rig([on("me/permissions", () => json(200, { data: [] })),
      on("me/accounts", () => json(200, { data: [{ ...PAGES.data[0]!,
        id: "1/../x" }] }))]);
    expect(await link(bad)).toMatchObject({ ok: false });
  });
  it("a cursor that is not strict is a platform error", async () => {
    const r = rig([...healthy(), on("2001/insights", () =>
      json(200, { data: [] })), on("2001/media", () => json(200,
      { data: [{ id: "3001", media_type: "IMAGE" }],
        paging: { next: "x", cursors: { after: "a).b(" } } }))]);
    await link(r);
    expect(await r.connector.readResults(CLIENT, span))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
});

describe("tokens in messages", () => {
  it("neither the user's nor the Page's token can appear", async () => {
    const page = PAGES.data[0]!.access_token;
    const r = rig([...healthy(), on("1001/insights", () => json(400,
      { error: { code: 100, message: `bad ${page} and ${"USER"}` } })),
    on("2001/insights", () => json(400, { error: { code: 100,
      message: `echo ${page}` } }))]);
    await link(r);
    const f: any = await r.connector.readResults(CLIENT,
      { ...span, platform: "facebook" });
    const i: any = await r.connector.readResults(CLIENT, span);
    for (const a of [f, i]) {
      expect(a.ok).toBe(false);
      expect(a.message).not.toContain(page);
      expect(a.message).not.toContain(r.token);
    }
  });
  it("Pages are named, not numbered, when the client must choose",
    async () => {
      const two = { data: [...PAGES.data, { ...PAGES.data[0]!, id: "1002",
        name: "Second", instagram_business_account: { id: "2002",
          username: "second" } }] };
      const r = rig([on("me/permissions", () => json(200, { data: [] })),
        on("me/accounts", () => json(200, two))]);
      const a: any = await link(r);
      expect(a.message).toContain("Demo Bakery, Second");
      expect(a.message).not.toMatch(/1001|1002|2001|2002/);
    });
});

describe("the account is the client's", () => {
  it("a mismatch with what was entered is refused, both shown",
    async () => {
      const r = rig();
      const a: any = await link(r, "instagram", {
        expectedHandle: "@someoneelse" });
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("@demobakery");
      expect(a.message).toContain("someoneelse");
      const p: any = await link(r, "instagram", {
        expectedPage: "Other Page" });
      expect(p.ok).toBe(false);
      expect(await link(r, "instagram", { expectedHandle: "DemoBakery",
        expectedPage: "Demo Bakery" })).toMatchObject({ ok: true });
    });
  it("with none given, says which account and Page were linked",
    async () => {
      const l: any = await link(rig());
      expect(l.linkedTo).toEqual({ page: { id: "1001",
        name: "Demo Bakery" }, instagram: { id: "2001",
        username: "demobakery" } });
      expect(consents.length).toBe(1);
    });
});

describe("the seam", () => {
  const serve = (h: Parameters<typeof createServer>[1]) =>
    new Promise<{ url: string; close: () => void }>((res) => {
      const s = createServer(h).listen(0, "127.0.0.1", () => res({
        url: `http://127.0.0.1:${(s.address() as AddressInfo).port}`,
        close: () => s.close() }));
    });
  it("a redirect is refused", async () => {
    const s = await serve((_q, w) => {
      w.writeHead(302, { location: "http://127.0.0.1:1/" }); w.end();
    });
    await expect(fetchHttp({ method: "GET", url: s.url, headers: {} }))
      .rejects.toThrow();
    s.close();
  });
  it("an answer over the cap is refused", async () => {
    const s = await serve((_q, w) => { w.end("x".repeat(5000)); });
    await expect(fetchHttp({ method: "GET", url: s.url, headers: {},
      maxBytes: 1000 })).rejects.toThrow("longer than");
    const ok = await fetchHttp({ method: "GET", url: s.url, headers: {},
      maxBytes: 6000 });
    expect(ok.body.length).toBe(5000);
    s.close();
  });
  it("the time limit stops the request", async () => {
    let aborted = false;
    const slow = withTimeout((r) => new Promise(() => {
      r.signal?.addEventListener("abort", () => { aborted = true; });
    }), 20);
    await expect(slow({ method: "GET", url: "http://x/", headers: {} }))
      .rejects.toThrow("timed out");
    expect(aborted).toBe(true);
  });
});
