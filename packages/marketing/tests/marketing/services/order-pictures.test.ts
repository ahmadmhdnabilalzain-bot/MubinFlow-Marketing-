// `order_pictures` through the tool host, with planted faults: who may
// call it, hosts, the client's yes, what is filed and what is refused.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startApp } from
  "../../../../web-capture/tests/fixtures/walk-app.mjs";
import {
  answer, CLIENT, picture, rig, YES,
} from "./order-pictures-rig";

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => { app = await startApp(); });
afterAll(async () => { await app.close(); });
const dir = mkdtempSync(join(tmpdir(), "op-film-"));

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
      const yesTo = answer("board", "keep");
      const fake = await t.call({ ...keep, clientSaid: yesTo });
      expect(fake.output.why).toMatch(/client's yes is needed/);
      expect(await t.filed()).toEqual([]);
      const words = `Fine, ${YES} please.`;
      await t.said(words);
      const clientSaid = answer("board", "keep", words);
      const yes = await t.call({ ...keep, clientSaid });
      expect(yes.output.status, JSON.stringify(yes)).toBe("filed");
      const [m] = await t.filed();
      expect(m).toMatchObject({ name: "board", from: "walk",
        shows: "today's board", permission: `client: ${words}` });
      expect(m!.source).toContain("127.0.0.1");
      expect(m!.covered).toContain("email address");
      // the same name again is a re-take: one record, the new picture
      await t.call({ do: "scroll" });
      const again = await t.call({ ...keep, clientSaid,
        names: [{ x: 10, y: 10, w: 40, h: 20 }] });
      expect(again.output.picture).toBeTruthy();
      const now = await t.filed();
      expect(now.length).toBe(1);
      expect(now[0]!.ref).not.toBe(m!.ref);
      await t.call({ do: "end" });
      // the trail stays after the walk is gone
      const trail = await t.r.ports.store.list(CLIENT, "web-walk-step");
      const steps = trail.ok ? trail.records.map((x) => x.record) : [];
      expect(steps.map((s) => s.move)).toEqual(["open", "scroll"]);
      expect(steps.filter((s) => !s.ref || s.why !== "test")).toEqual([]);
      expect((await t.call({ do: "scroll" })).output.why)
        .toMatch(/no walk/);
    }, 60_000);

  it("walks only the client's hosts, and only for some roles", async () => {
    const t = await rig();
    const out = await t.call({ do: "open", address: "https://x.example/" });
    expect(out.output.status).toBe("refused");
    const other = await rig("copywriter");
    const no = await other.call({ do: "open", address: app.url });
    expect(no.ok).toBe(false);
    expect(no.message).toMatch(/your role/);
  }, 60_000);

  it("refuses aloud an address too long to keep, never cuts it",
    async () => {
      const t = await rig();
      // short as typed; the browser spells each letter in six characters
      const long = `${app.url}/jobs?q=${"é".repeat(500)}`;
      const out = await t.call({ do: "open", address: long });
      expect(JSON.stringify(out)).toMatch(/nothing is cut/);
      const trail = await t.r.ports.store.list(CLIENT, "web-walk-step");
      expect(trail.ok && trail.records).toEqual([]);
    }, 60_000);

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
    const r = await t.call({ ...up, file: ref, names,
      clientSaid: answer(ref, "upload") });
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
    const t = await rig("client-onboarding", { store: { get,
      allows: async () => true } });
    await t.said(`Our app is ${listing}`, "Where is your app listed?");
    expect((await t.call(ask1)).output.why).toMatch(/yes is needed/);
    const words = `${YES}. Our app is ${listing}`;
    await t.said(words);
    const y = "https://apps.apple.com/ae/app/y/id999";
    const other = await t.call({ ...ask1, address: y,
      clientSaid: answer(y, "store", words) });
    expect(other.output.status).toBe("refused");
    const r = await t.call({ ...ask1,
      clientSaid: answer(listing, "store", words) });
    expect(r.output.status, JSON.stringify(r)).toBe("filed");
    expect((await t.filed()).map((m) => m.name))
      .toEqual(["store-1", "store-2"]);
  });
});

// No Claude call sees frames of a film (LEDGER 4ox): both moves are shut.
describe("recordings", () => {
  it.each(["sheet", "still"])("%s shows no agent a frame", async (move) => {
    const t = await rig();
    const ref = await t.upload(new Uint8Array([0, 0, 0, 24]), "mp4");
    const r = await t.call({ do: move, file: ref, n: 1,
      name: "screen", shows: "a screen" });
    expect(r.output.status).toBe("refused");
    expect(r.output.why).toMatch(/4ox.*screenshots/);
    expect(r.output.picture).toBeUndefined();
    expect(await t.filed()).toEqual([]);
  });
});
