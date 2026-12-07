import { describe, expect, it } from "vitest";
import { createAvViewer } from "../src";
import { ok, rig, scripted } from "./kit";

const rec = () => ({
  hook: { from: "00:00", to: "00:02", text: "A cup is poured." },
  structure: [{ from: "00:00", to: "00:02", what: "Pour, then logo." }],
  cuts: { times: ["00:01"], rhythm: "One cut a second." },
  words: [{ at: "00:01", text: "Open now" }],
  speech: [{ from: "00:00", to: "00:01", text: "Good morning." }],
  sound: [{ from: "00:00", to: "00:02", what: "Soft piano; a pour." }],
  callToAction: { at: "00:01", text: "Visit today" },
  lessons: [{ at: "00:00", text: "Open on the pour." }],
});

async function go(reply: unknown, src: (f: string) => unknown) {
  const { cfg, file } = await rig();
  const http = scripted(ok(typeof reply === "string" ? reply
    : JSON.stringify(reply)));
  const v = createAvViewer({ ...cfg, http });
  return { out: await v.describe("demo-cafe", src(file) as never), http };
}

describe("describe", () => {
  it("returns the record, each item with its time", async () => {
    const { out } = await go(rec(), (file) => ({ file }));
    if (!out.ok) throw new Error(out.message);
    expect(out.record.hook).toMatchObject({ from: 0, to: 2000 });
    expect(out.record.cuts.times).toEqual([1000]);
    expect(out.record.callToAction).toMatchObject({ at: 1000 });
    expect(out.costMicros).toBeGreaterThan(0);
  });

  it("asks for nothing about how many saw it, and refuses it unasked",
    async () => {
      const { http } = await go(rec(), (file) => ({ file }));
      expect(String(http.seen[0]!.body)).toContain("Say nothing about how "
        + "many people saw it");
      const bad = { ...rec(), views: 1_000_000 };
      const { out } = await go(bad, (file) => ({ file }));
      expect(!out.ok && out.code).toBe("invalid-input");
    });

  it("refuses a time outside the film and prose", async () => {
    const r = rec(); r.cuts.times = ["09:00"];
    expect((await go(r, (file) => ({ file }))).out.ok).toBe(false);
    expect((await go("lovely film", (file) => ({ file }))).out.ok)
      .toBe(false);
  });

  it("takes a public address of the one form the page shows", async () => {
    const u = { url: "https://www.youtube.com/watch?v=9hE5-98ZeCg",
      lengthMs: 2000 };
    const { out, http } = await go(rec(), () => u);
    expect(out.ok).toBe(true);
    const b = JSON.parse(String(http.seen[0]!.body)) as {
      input: { uri?: string }[] };
    expect(b.input[0]!.uri).toBe(u.url);
    const yt = "www.youtube.com/watch?v=9hE5-98ZeCg";
    for (const url of ["https://example.com/a.mp4", `http://${yt}`,
      `https://${yt}&list=y`]) {
      const r = await go(rec(), () => ({ url, lengthMs: 2000 }));
      expect(r.out.ok).toBe(false);
      expect(r.http.seen.length).toBe(0);
    }
  });

  it("is gated like watching", async () => {
    const { cfg, file } = await rig({ mayLeave: undefined });
    const http = scripted(ok("{}"));
    const v = createAvViewer({ ...cfg, http });
    const out = await v.describe("demo-cafe", { file });
    expect(!out.ok && out.code).toBe("not-connected");
    expect(http.seen.length).toBe(0);
  });
});
