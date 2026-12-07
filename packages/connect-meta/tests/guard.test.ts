// Requests that cannot be sent twice, claims shared by two
// connectors, files checked and bounded, and what is kept to scrub.
import { describe, expect, it } from "vitest";
import {
  createMetaConnector, memoryLedger, Seen,
} from "../src";
import { withTimeout } from "../src/http";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  at, CLIENT, fbMeta, files, healthy, igMeta, json, link, mkPost, rig,
  scriptedAll, store,
} from "./wkit";

const ok = async () => ({ ok: true as const });
const UNKNOWN = "outcome unknown: look at the account";
const W = (r: any) => r.host.capabilities.worker;
const pub = (r: any, post: unknown, key: string) => r.connector.publish(
  W(r), CLIENT, { idempotencyKey: key, post });

describe("a request with no answer is never sent twice", () => {
  const cases: [string, string, string[], () => unknown, RegExp][] = [
    ["a plain post", "key-g-000001", [], () => mkPost("facebook", "text",
      [], "Hello"), /1001\/feed$/],
    ["a film", "key-g-000002", ["f.mp4"], () => mkPost("facebook",
      "long-video", ["f.mp4"], "Film"), /1001\/videos$/],
    ["a picture", "key-g-000003", ["a.jpg"], () => mkPost("facebook",
      "image", ["a.jpg"], "Pic"), /1001\/photos$/],
  ];
  for (const [name, key, refs, post, route] of cases) {
    it(`${name}: a repeat refuses as unknown and sends nothing`,
      async () => {
        const m = fbMeta();
        const r = rig([at("POST", route, () => {
          throw new Error("socket closed");
        }), ...m.handlers], undefined, () => ({
          files: files(store(...refs)), check: ok }));
        await link(r, "facebook");
        expect(await pub(r, post(), key)).toMatchObject({ ok: false });
        const n = r.seen.length;
        const again: any = await pub(r, post(), key);
        expect(again).toMatchObject({ ok: false, message: UNKNOWN });
        expect(r.seen.length).toBe(n);
      });
  }
  it("a reel's finish is guarded; its upload can be resumed",
    async () => {
      const m = fbMeta();
      let broken = true;
      const r = rig([at("POST", /1001\/video_reels$/, (_u, _r, f) => {
        if (f.get("upload_phase") === "finish" && broken) {
          throw new Error("socket closed");
        }
        return undefined;
      }), ...m.handlers], undefined, () => ({
        files: files(store("r.mp4")), check: ok }));
      await link(r, "facebook");
      const post = mkPost("facebook", "short-video", ["r.mp4"], "Reel");
      await pub(r, post, "key-g-000004");
      broken = false;
      const n = r.seen.length;
      expect(await pub(r, post, "key-g-000004")).toMatchObject({
        ok: false, message: UNKNOWN });
      expect(r.seen.length).toBe(n);
    });
  it("a reply with no answer is not sent again", async () => {
    const calls: string[] = [];
    const r = rig([...healthy(),
      at("GET", "2001/media", () => json(200, { data: [{ id: "9001" }] })),
      at("GET", "9001/comments", () => json(200, { data: [{ id: "301",
        text: "Hi", username: "fan", timestamp:
        "2026-12-06T08:00:00+0000" }] })),
      at("POST", "301/replies", () => {
        calls.push("x"); throw new Error("socket closed");
      })]);
    await link(r);
    const id = ((await r.connector.listConversations(CLIENT,
      "instagram")) as any).conversations[0].id;
    const reply = () => r.connector.reply(W(r), CLIENT, {
      idempotencyKey: "key-g-000005", platform: "instagram",
      conversationId: id, words: "Thanks" });
    expect(await reply()).toMatchObject({ ok: false });
    expect(await reply()).toMatchObject({ ok: false, message: UNKNOWN });
    expect(calls).toHaveLength(1);
  });
  it("uploads have their own time limit", async () => {
    const m = igMeta();
    const r = rig(m.handlers, undefined, () => ({
      files: files(store("r.mp4")), check: ok, uploadTimeoutMs: 123_456,
      polls: { max: 2, everyMs: 1 }, sleep: async () => {} }));
    await link(r);
    await pub(r, mkPost("instagram", "short-video", ["r.mp4"], "Reel"),
      "key-g-000006");
    const up = r.seen.find((c: any) => c.url.includes("rupload"))!;
    expect(up.timeoutMs).toBe(123_456);
    expect(r.seen.find((c: any) => c.url.includes("media_publish"))!
      .timeoutMs).toBeUndefined();
    let seen = 0;
    const slow = withTimeout(async (q) => new Promise((_res, rej) => {
      q.signal!.addEventListener("abort", () => { seen += 1; rej(new Error(
        "aborted")); });
    }), 5);
    await expect(slow({ method: "POST", url: "https://x/", headers: {},
      timeoutMs: 40 })).rejects.toThrow();
    expect(seen).toBe(1);
  });
});

/** Two connectors on one store and one ledger, as two processes. */
function two() {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const m = igMeta();
  const s = scriptedAll(m.handlers);
  const ledger = memoryLedger();
  const opts = { store: host.ports.store, secrets: host.ports.secrets,
    adapter: host.capabilities.adapter, clock: host.ports.clock,
    http: s.http, ledger, files: files(store("a.jpg")), check: ok,
    polls: { max: 2, everyMs: 1 }, sleep: async () => {} };
  return { host, m, a: createMetaConnector(opts),
    b: createMetaConnector(opts), seen: s.seen };
}

describe("claims are shared", () => {
  it("two connectors with one key publish once", async () => {
    const t = two();
    await link({ connector: t.a.connector, host: t.host,
      token: "USER-1234567890" } as never);
    const post = mkPost("instagram", "image", ["a.jpg"], "Fresh");
    const go = (c: typeof t.a) => c.connector.publish(
      t.host.capabilities.worker, CLIENT,
      { idempotencyKey: "key-g-000007", post } as never);
    const [x, y]: any[] = await Promise.all([go(t.a), go(t.b)]);
    expect(t.m.seen.containers).toHaveLength(1);
    expect(t.m.seen.published).toHaveLength(1);
    expect([x.ok, y.ok].filter(Boolean)).toHaveLength(1);
  });
  it("one key with another shape is a conflict while the first runs",
    async () => {
      const t = two();
      await link({ connector: t.a.connector, host: t.host,
        token: "USER-1234567890" } as never);
      const go = (c: typeof t.a, words: string) => c.connector.publish(
        t.host.capabilities.worker, CLIENT, { idempotencyKey:
          "key-g-000008", post: mkPost("instagram", "image", ["a.jpg"],
            words) } as never);
      const [x, y]: any[] = await Promise.all([go(t.a, "One"),
        go(t.a, "Two")]);
      expect([x.code, y.code]).toContain("idempotency-conflict");
      const [p, q]: any[] = await Promise.all([go(t.a, "Three"),
        go(t.b, "Four")]);
      expect([p.code, q.code]).toContain("idempotency-conflict");
      expect(t.m.seen.published.length).toBeLessThanOrEqual(2);
    });
});

describe("files are checked and bounded before anything is sent", () => {
  it("with no checker, a write that needs a file is refused", async () => {
    const m = igMeta();
    const r = rig(m.handlers, undefined, () => ({
      files: files(store("a.jpg")) }));
    await link(r);
    const a: any = await pub(r, mkPost("instagram", "image", ["a.jpg"],
      "x"), "key-g-000009");
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(a.message).toContain("checker");
    expect(m.seen.containers).toHaveLength(0);
    const r2 = rig(fbMeta().handlers);
    await link(r2, "facebook");
    const text: any = await pub(r2, mkPost("facebook", "text", [], "x"),
      "key-g-000010");
    expect(text.ok).toBe(true);
  });
  it("a file over its kind's limit is refused before the checker",
    async () => {
      const m = igMeta();
      let asked = 0;
      const r = rig(m.handlers, undefined, () => ({
        files: files(store("a.jpg")), fileLimits: { instagram:
          { image: 5 } }, check: async () => { asked += 1;
          return { ok: true as const }; } }));
      await link(r);
      const a: any = await pub(r, mkPost("instagram", "image", ["a.jpg"],
        "x"), "key-g-000011");
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("at most 5");
      expect(asked).toBe(0);
      expect(m.seen.containers).toHaveLength(0);
    });
});

describe("what is kept to scrub is bounded and dropped", () => {
  it("holds a bounded number for each link, and the app's apart", () => {
    const s = new Seen();
    for (let i = 0; i < 100; i++) s.add("c1", "instagram", `tok-${i}`);
    s.addApp("app-secret");
    expect(s.size("c1", "instagram")).toBeLessThanOrEqual(24);
    expect(s.list("c1", "instagram")).toContain("tok-99");
    expect(s.list("c1", "instagram")).not.toContain("tok-0");
    expect(s.list("c2", "instagram")).toEqual(["app-secret"]);
    s.drop("c1", "instagram");
    expect(s.list("c1", "instagram")).toEqual(["app-secret"]);
  });
});
