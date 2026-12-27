// The studio film client against a scripted stand-in. No live call.
import { describe, expect, it } from "vitest";
import type { HttpRequest, HttpResponse } from "../src/types";
import { askProblem, codeOf, filmInput, filmSite } from
  "../src/runpod-studio-film";

const enc = (o: unknown): HttpResponse => ({ status: 200, headers: {},
  body: new TextEncoder().encode(JSON.stringify(o)) });
const b64 = (s: string) => Buffer.from(s).toString("base64");
const ASK = { url: "https://example.com/", width: 1440, height: 900,
  seconds: 10, frames: 4 };
const GOOD = { ok: true, kind: "site-film", video_b64: b64("webm"),
  frames_b64: [b64("a"), b64("b")], renderer: "NVIDIA RTX 4090",
  gpu: true, seconds: 10 };

/** Scripts the worker: /run, then each /status answer in turn. */
function rig(statuses: HttpResponse[], run?: HttpResponse) {
  const seen: HttpRequest[] = [];
  let n = 0;
  const http = async (r: HttpRequest): Promise<HttpResponse> => {
    seen.push(r);
    if (r.url.endsWith("/run")) return run ?? enc({ id: "j1",
      status: "IN_QUEUE" });
    if (r.url.includes("/status/")) return statuses[
      Math.min(n++, statuses.length - 1)] ?? enc({});
    return enc({});
  };
  const deps = { endpointId: "ep1", key: "k-secret-0001", http,
    sleep: async () => {} };
  return { seen, deps };
}
const done = (o: object) => enc({ id: "j1", status: "COMPLETED",
  output: GOOD, ...o });

describe("filmSite", () => {
  it("answers video, stills, renderer and gpu", async () => {
    const { deps, seen } = rig([enc({ status: "IN_PROGRESS" }), done({})]);
    const r: any = await filmSite(ASK, deps);
    expect(r.ok).toBe(true);
    expect(Buffer.from(r.video).toString()).toBe("webm");
    expect(r.frames.map((f: Uint8Array) => Buffer.from(f).toString()))
      .toEqual(["a", "b"]);
    expect(r).toMatchObject({ renderer: "NVIDIA RTX 4090", gpu: true,
      seconds: 10 });
    const run = seen.find((s) => s.url.endsWith("/run"))!;
    expect(seen.filter((s) => s.url.endsWith("/run"))).toHaveLength(1);
    expect(run.headers.authorization).toBe("Bearer k-secret-0001");
    expect(JSON.parse(run.body!).input).toEqual({ kind: "site-film",
      url: ASK.url, width: 1440, height: 900, seconds: 10, frames: 4 });
  });

  it("sends a built site as base64 and reports a software gpu", async () => {
    const { deps, seen } = rig([done({ output: { ...GOOD,
      renderer: "SwiftShader", gpu: false } })]);
    const r: any = await filmSite({ ...ASK, url: undefined,
      site: new Uint8Array([1, 2, 3]) }, deps);
    expect(r.ok && r.gpu).toBe(false);
    const sent = JSON.parse(seen[0]?.body ?? "{}").input;
    expect(sent.site_b64).toBe(Buffer.from([1, 2, 3]).toString("base64"));
    expect(sent.url).toBeUndefined();
  });

  it("is not configured without an endpoint or a key", async () => {
    const { deps } = rig([]);
    for (const d of [{ ...deps, endpointId: undefined },
      { ...deps, key: "" }]) {
      expect(await filmSite(ASK, d)).toMatchObject({ ok: false,
        code: "not-configured" });
    }
  });

  it("refuses a bad ask before sending anything", async () => {
    const { deps, seen } = rig([]);
    const bad: any[] = [{ ...ASK, site: new Uint8Array(1) },
      { ...ASK, url: undefined }, { ...ASK, url: "http://x.com/" },
      { ...ASK, seconds: 3 }, { ...ASK, frames: 13 },
      { ...ASK, width: 100 }, { ...ASK, height: 1.5 }];
    for (const a of bad) {
      expect(await filmSite(a, deps)).toMatchObject({ ok: false,
        code: "refused" });
    }
    expect(seen).toHaveLength(0);
  });

  it("says too-big for a site over 8 MB", () => {
    const a = askProblem({ ...ASK, url: undefined,
      site: new Uint8Array(8_000_001) });
    expect(a).toMatchObject({ ok: false, code: "too-big" });
  });

  it("maps the worker's words to codes", async () => {
    expect(codeOf("refused: url must be https on a public address"))
      .toBe("refused");
    expect(codeOf("refused: the film does not fit the 9 MB answer limit"))
      .toBe("too-big");
    expect(codeOf("RuntimeError: chromium crashed")).toBe("failed");
    const out = (error: string) => done({ output: { error } });
    const r1: any = await filmSite(ASK, rig([out("refused: nope")]).deps);
    expect(r1).toMatchObject({ code: "refused" });
    const r2: any = await filmSite(ASK, rig([enc({ status: "FAILED",
      error: "RuntimeError: boom k-secret-0001" })]).deps);
    expect(r2.code).toBe("failed");
    expect(r2.message).not.toContain("k-secret-0001");
  });

  it("maps a rejected key and a failed submit", async () => {
    const k: any = await filmSite(ASK, rig([], { status: 401,
      headers: {}, body: new Uint8Array() }).deps);
    expect(k).toMatchObject({ ok: false, code: "refused" });
    const s: any = await filmSite(ASK, rig([], { status: 500,
      headers: {}, body: new Uint8Array() }).deps);
    expect(s).toMatchObject({ ok: false, code: "failed" });
  });

  it("never repeats the submit when none answers", async () => {
    let runs = 0;
    const deps = { endpointId: "ep1", key: "k", sleep: async () => {},
      http: async (r: HttpRequest): Promise<HttpResponse> => {
        if (r.url.endsWith("/run")) { runs++; throw new Error("reset"); }
        return enc({});
      } };
    const r: any = await filmSite(ASK, deps);
    expect(r).toMatchObject({ ok: false, code: "failed" });
    expect(r.message).toContain("may have been accepted");
    expect(runs).toBe(1);
  });

  it("cancels when the wait runs out", async () => {
    const { deps, seen } = rig([enc({ status: "IN_PROGRESS" })]);
    const r: any = await filmSite(ASK, { ...deps, maxWaitMs: 2500 });
    expect(r).toMatchObject({ ok: false, code: "failed" });
    expect(r.message).toContain("cancelled");
    expect(seen.some((s) => s.url.endsWith("/cancel/j1"))).toBe(true);
  });

  it("builds the worker input", () => {
    expect(filmInput({ ...ASK, url: undefined,
      site: new Uint8Array([9]) })).toMatchObject({ site_b64: "CQ==" });
  });
});

// kept by what is rendered, not by any words: two at once are one job
describe("filmSite, two runs at once", () => {
  it("sends one job; the other is told it is under way", async () => {
    const { deps, seen } = rig([done({})]);
    const both: any[] = await Promise.all([filmSite(ASK, deps),
      filmSite(ASK, deps)]);
    expect(seen.filter((s) => s.url.endsWith("/run"))).toHaveLength(1);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
  });
});

describe("filmSite pays once for one built page", () => {
  const page = { ...ASK, url: undefined, site: new Uint8Array([1, 2, 3]) };
  const sends = (seen: HttpRequest[]) =>
    seen.filter((s) => s.url.endsWith("/run")).length;

  it("two runs a chance gap apart, 20 rounds: one send each", async () => {
    for (let i = 0; i < 20; i += 1) {
      const { deps, seen } = rig([done({})]);
      const site = new Uint8Array([4, i]);
      const run = async (wait: number) => {
        await new Promise((r) => setTimeout(r, wait));
        const got: any = await filmSite({ ...page, site }, deps);
        got.stored?.();
      };
      await Promise.all([run(0), run(Math.random() * 20)]);
      expect(sends(seen)).toBe(1);
    }
  });

  it("killed after the send: nothing is sent again", async () => {
    const { deps, seen } = rig([done({})]);
    const lost = { ...deps, http: async (r: HttpRequest) => {
      await deps.http(r);
      throw new Error("socket hang up");
    } };
    await filmSite(page, lost);
    const again = await filmSite(page, deps);
    expect(again.ok).toBe(false);
    expect(sends(seen)).toBe(1);
  });

  it("killed before the film was stored: the rerun collects it", async () => {
    const { deps, seen } = rig([done({})]);
    await filmSite(page, deps);
    expect((await filmSite(page, deps)).ok).toBe(true);
    expect(sends(seen)).toBe(1);
  });

  it("stored: the same page again sends nothing, a rebuilt one once",
    async () => {
      const { deps, seen } = rig([done({})]);
      const first: any = await filmSite(page, deps);
      first.stored();
      const again: any = await filmSite(page, deps);
      expect(again).toMatchObject({ ok: true, gpu: true, seconds: 10,
        renderer: first.renderer });
      expect(Buffer.from(again.video).toString()).toBe("webm");
      expect(again.frames).toHaveLength(2);
      expect(sends(seen)).toBe(1);
      await filmSite({ ...page, site: new Uint8Array([9]) }, deps);
      expect(sends(seen)).toBe(2);
    });
});
