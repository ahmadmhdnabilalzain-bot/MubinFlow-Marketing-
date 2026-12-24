// `order_pictures` through the tool host, with planted faults: who may
// call it, hosts, the client's yes, what is filed and what is refused.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, marketingToolHost,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { startApp } from
  "../../../../web-capture/tests/fixtures/walk-app.mjs";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => { app = await startApp(); });
afterAll(async () => { await app.close(); });

const YES = "yes, cover the contact details";
const dir = mkdtempSync(join(tmpdir(), "op-"));
function picture(name: string, filter: string, size: string) {
  const out = join(dir, name);
  const sep = filter.includes("=") ? ":" : "=";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i",
    `${filter}${sep}size=${size}`, "-frames:v", "1", out]);
  return new Uint8Array(readFileSync(out));
}

async function rig(agent = "client-onboarding", more: object = {}) {
  const r = await m2aRig();
  const w = await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
    files: [], website: "https://bakery.example/", socialLinks: [],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, {
    walk: { allowLocal: true, ownHosts: ["127.0.0.1"] }, ...more });
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, todo: marketingTodoOf(step), builtFrom: [],
    period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const host = tools.forRun({ client: CLIENT, agent: agent as never, task,
    step });
  const call = async (input: object) =>
    ask(await host.call("order_pictures", { why: "test", ...input }));
  const said = async (text: string) => {
    const at = "2026-12-06T09:00:00Z";
    const c = await r.ports.store.create(CLIENT, "intake-chat", {
      client: CLIENT, order: "o1", service: "website", status: "open",
      scenario: "upgrade", turns: [{ from: "client", text, at }],
      floor: {}, benchmarks: [], brief: {}, briefVersion: 0, uploads: [],
      study: null, ready: false, startedAt: at } as never);
    if (!c.ok) throw new Error(c.message);
  };
  const filed = async () => {
    const l = await r.ports.store.list(CLIENT, "web-material");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const upload = async (bytes: Uint8Array, ext = "png") => {
    const p = await r.ports.files.put(CLIENT, { purpose: "other", bytes,
      extension: ext });
    if (!p.ok) throw new Error(p.message);
    return p.ref;
  };
  return { r, call, said, filed, upload };
}

describe("walking through the host", () => {
  it("files a screen with source, date, permission and what it shows",
    async () => {
      const t = await rig();
      const o = await t.call({ do: "open", address: app.url });
      expect(o.output.status).toBe("ok");
      expect(o.output.asData).toBe(true);
      expect(o.output.picture).toBeTruthy();
      const keep = { do: "keep", name: "board", shows: "today's board" };
      const no = await t.call(keep);
      expect(no.output.why).toMatch(/contact details|email/);
      // a yes the client never said is not a yes
      const fake = await t.call({ ...keep, clientYes: YES });
      expect(fake.output.why).toMatch(/client's yes is needed/);
      expect(await t.filed()).toEqual([]);
      await t.said(`Fine, ${YES} please.`);
      const yes = await t.call({ ...keep, clientYes: YES });
      expect(yes.output.status, JSON.stringify(yes)).toBe("filed");
      const [m] = await t.filed();
      expect(m).toMatchObject({ name: "board", from: "walk",
        shows: "today's board", permission: `client: ${YES}` });
      expect(m!.source).toContain("127.0.0.1");
      expect(m!.covered).toContain("email address");
      expect((await t.call({ ...keep, clientYes: YES })).ok).toBe(false);
      await t.call({ do: "end" });
      expect((await t.call({ do: "scroll" })).output.why)
        .toMatch(/no walk/);
    });

  it("walks only the client's hosts, and only for some roles", async () => {
    const t = await rig();
    const out = await t.call({ do: "open", address: "https://x.example/" });
    expect(out.output.status).toBe("refused");
    const other = await rig("copywriter");
    const no = await other.call({ do: "open", address: app.url });
    expect(no.ok).toBe(false);
    expect(no.message).toMatch(/your role/);
  });

  it("closes pressing that would act", async () => {
    const t = await rig();
    const v = await t.call({ do: "open", address: `${app.url}/jobs` });
    const renew = v.output.controls.find((c: { label: string }) =>
      c.label === "Create visit");
    expect(renew.closed).toBeTruthy();
    const p = await t.call({ do: "press", n: renew.n });
    expect(p.output.status).toBe("refused");
    expect(app.hits.filter((h) => !h.startsWith("GET "))).toEqual([]);
    await t.call({ do: "end" });
  });
});

describe("uploads", () => {
  const up = { do: "upload", name: "screen", shows: "their screen" };
  it("refuses a blank or small picture, files a good one", async () => {
    const t = await rig();
    for (const [n, f, size, why] of [["b.png", "color=c=white", "900x600",
      /blank/], ["s.png", "testsrc", "320x200", /too small/]] as const) {
      const ref = await t.upload(picture(n, f, size));
      expect((await t.call({ ...up, file: ref })).output.why).toMatch(why);
    }
    const good = await t.upload(picture("g.png", "testsrc", "900x600"));
    expect((await t.call({ do: "look", file: good })).output.picture)
      .toBe(good);
    expect((await t.call({ ...up, file: good })).output.status)
      .toBe("filed");
    expect((await t.filed())[0]).toMatchObject({ from: "upload",
      permission: "client: sent this file to us themselves" });
  });

  it("covers names only with the client's yes", async () => {
    const t = await rig();
    const ref = await t.upload(picture("n.png", "testsrc", "900x600"));
    const names = [{ x: 10, y: 10, w: 100, h: 30 }];
    expect((await t.call({ ...up, file: ref, names })).output.why)
      .toMatch(/yes is needed/);
    await t.said(YES);
    const r = await t.call({ ...up, file: ref, names, clientYes: YES });
    expect(r.output.covered).toEqual(["names or figures"]);
  });
});

describe("store page", () => {
  const listing = "https://apps.apple.com/ae/app/x/id123";
  const png = () => picture("shot.png", "testsrc", "900x1600");
  const get = async (u: string) => ({ status: 200, body: u.includes("lookup")
    ? Buffer.from(JSON.stringify({ results: [{ screenshotUrls:
      ["https://a/1.png", "https://a/2.png"] }] }))
    : Buffer.from(png()) });
  const ask1 = { do: "store", address: listing, name: "store",
    shows: "the app's store pictures" };

  it("needs the yes and a listing the client gave", async () => {
    const t = await rig("client-onboarding", { store: { get } });
    expect((await t.call(ask1)).output.why).toMatch(/yes is needed/);
    await t.said(`${YES}. Our app is ${listing}`);
    const other = await t.call({ ...ask1, clientYes: YES,
      address: "https://apps.apple.com/ae/app/y/id999" });
    expect(other.output.status).toBe("refused");
    const r = await t.call({ ...ask1, clientYes: YES });
    expect(r.output.status, JSON.stringify(r)).toBe("filed");
    expect((await t.filed()).map((m) => m.name))
      .toEqual(["store-1", "store-2"]);
  });
});

describe("recordings", () => {
  it("shows stills and files the one picked by number", async () => {
    const film = join(dir, "film.mp4");
    execFileSync("ffmpeg", ["-y", "-v", "error",
      "-f", "lavfi", "-i", "testsrc=size=960x600:duration=3:rate=10",
      "-f", "lavfi", "-i", "smptebars=size=960x600:duration=3:rate=10",
      "-filter_complex", "[0]trim=0:1,loop=30:1:5,setpts=N/10/TB[a];"
        + "[1]setpts=PTS-STARTPTS[b];[a][b]concat=n=2[v]", "-map", "[v]",
      "-pix_fmt", "yuv420p", film]);
    const t = await rig();
    const ref = await t.upload(new Uint8Array(readFileSync(film)), "mp4");
    const s = await t.call({ do: "sheet", file: ref });
    expect(s.output.status, JSON.stringify(s)).toBe("sheet");
    expect(s.output.candidates.length).toBeGreaterThanOrEqual(2);
    const k = await t.call({ do: "still", file: ref, n: 2,
      name: "bars", shows: "the second screen" });
    expect(k.output.status, JSON.stringify(k)).toBe("filed");
    expect((await t.filed())[0]!.source).toMatch(/#t=/);
    const none = await t.call({ do: "still", file: ref, n: 99,
      name: "x", shows: "nothing there" });
    expect(none.ok).toBe(false);
  });
});
