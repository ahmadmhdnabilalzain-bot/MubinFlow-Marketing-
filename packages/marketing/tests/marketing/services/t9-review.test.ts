import { describe, expect, it } from "vitest";
import { marketingToolHost } from "../../../src/marketing";
import { marketingRenderDrop }
  from "../../../src/marketing/services/toolhost-render-ledger";
import { said, submission } from "./m2a-kit";
import { ask, maker, scene, t9Rig, type T9Rig } from "./t9-kit";

const final = { mode: "final", times: undefined };
const draft = { mode: "draft", times: undefined };
const jobs = async (r: T9Rig) => ((await r.ports.store.list("demo-bakery",
  "media-job")) as any).records.map((x: any) => x.record);

describe("bad-input does not echo names", () => {
  it("counts unknown keys and withholds card-like text", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const m = said(ask(await host.call("media_render", { ...scene(),
      secretvalue: 1, "4111111111111111": 2 })));
    expect(m).toMatch(/unknown keys: 2/);
    expect(m).not.toContain("secretvalue");
    expect(m).not.toContain("4111");
  });
  it("withholds an issue whose text could be a card number", async () => {
    const r = await t9Rig();
    const { host } = await r.run("film-editor", "video-deliverable");
    const s = submission("video-deliverable", 1, "draft", "demo-bakery",
      true);
    (s.document.body as any)["4111 1111 1111 1111"] = 1;
    const m = said(ask(await host.call("artifact_submit", s)));
    expect(m).not.toMatch(/4111/);
  });
});

describe("the cite check and a final in flight", () => {
  const cite = async (r: T9Rig, hash: string) => {
    const s = submission("video-deliverable", 1, "draft", "demo-bakery",
      true);
    for (const f of (s.document.body as any).files) f.fileHash = hash;
    const { host } = await r.run("film-editor", "video-deliverable");
    return ask(await host.call("artifact_submit", s));
  };
  it("refuses while a newer final is queued", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const first = ask(await host.call("media_render",
      { ...scene(), ...final })).output;
    let during = "";
    r.media.options.during = async () => {
      during = said(await cite(r, first.fileHash));
    };
    await host.call("media_render", { ...scene(), ...final });
    expect(during).toMatch(/^not-rendered: a newer final .* still being/);
  });
  it("judges the cite inside the submit's own transaction", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const first = ask(await host.call("media_render",
      { ...scene(), ...final })).output;
    // A final made between the door and the write is seen by the check.
    const real = r.ports.store.transaction.bind(r.ports.store);
    let racing = false;
    (r.ports.store as any).transaction = async (c: string, f: any) => {
      if (!racing) {
        racing = true;
        await host.call("media_render", { ...scene(), ...final });
      }
      return real(c, f);
    };
    expect(said(await cite(r, first.fileHash)))
      .toMatch(/^not-rendered: a file cited is not the latest/);
  });
});

describe("media_render: what is stored and counted", () => {
  const stored = async (r: T9Rig) => {
    const l = await r.ports.store.list("demo-bakery", "media-job");
    return (l as any).records.map((x: any) => x.record.requestSheet);
  };
  it("stores nothing for a call past the bound", async () => {
    const r = await t9Rig({ renders: { stills: 1, draft: 1, final: 1 } });
    const { host } = await maker(r);
    await host.call("media_render", scene());
    const puts: string[] = [];
    const put = r.ports.files.put.bind(r.ports.files);
    r.ports.files.put = async (c, i) => { puts.push(i.purpose);
      return put(c, i); };
    const a = ask(await host.call("media_render", scene({ source: "<b>" })));
    expect(said(a)).toMatch(/^over-quota/);
    expect(puts).toEqual([]);
  });
  it("removes the source of a render that gave nothing", async () => {
    const r = await t9Rig({ media: { refuse: "no" } });
    const { host } = await maker(r);
    await host.call("media_render", scene({ source: "<unique-1>" }));
    const removed: string[] = [];
    const rm = r.ports.files.remove.bind(r.ports.files);
    r.ports.files.remove = async (c, ref) => { removed.push(ref);
      return rm(c, ref); };
    await host.call("media_render", scene({ source: "<unique-2>" }));
    expect(removed).toHaveLength(1);
    expect((await r.ports.files.read("demo-bakery", removed[0]!)).ok)
      .toBe(false);
  });
  it("keeps a source another job still uses", async () => {
    const r = await t9Rig({ media: { refuse: "no" } });
    const { host } = await maker(r);
    await host.call("media_render", scene());
    await host.call("media_render", scene());
    const [one, two] = await jobs(r);
    const f: any = await r.ports.files.put("demo-bakery", { purpose: "other",
      bytes: new TextEncoder().encode("shared"), extension: "json" });
    const env = { ports: r.ports, run: { client: "demo-bakery" } } as never;
    const point = async (id: string, ref: string) => {
      const g: any = await r.ports.store.get("demo-bakery", "media-job", id);
      await r.ports.store.replace("demo-bakery", "media-job",
        { ...g.record, requestSheet: ref }, g.version);
    };
    const there = async () => (await r.ports.files.read("demo-bakery",
      f.ref)).ok;
    await point(one.id, f.ref);
    await point(two.id, f.ref);
    await marketingRenderDrop(env, one, f.ref);
    expect(await there()).toBe(true);
    await point(two.id, "demo-bakery/other/else.json");
    await marketingRenderDrop(env, one, f.ref);
    expect(await there()).toBe(false);
  });
  it("cuts off a renderer that always fails", async () => {
    const r = await t9Rig({ media: { badShape: true }, failedRenders: 3 });
    const { host } = await maker(r);
    for (let i = 0; i < 3; i += 1) {
      expect(said(ask(await host.call("media_render", scene()))))
        .toMatch(/^internal/);
    }
    const a = ask(await host.call("media_render", scene()));
    expect(said(a)).toMatch(/^over-quota: 3 renders of this task failed/);
    expect(r.media.log).toHaveLength(3);
  });
  it("has a bound per piece above the per-task bounds", async () => {
    const r = await t9Rig({ renders: { stills: 100, draft: 100,
      final: 100 }, pieceRenders: { draft: 12 } });
    for (let t = 0; t < 7; t += 1) {
      const { host } = await r.run(t % 2 ? "film-editor" : "graphic-designer",
        t % 2 ? "video-deliverable" : "design-deliverable", "k1",
        t % 3 === 0 ? "start" : "submit", t + 1);
      for (let i = 0; i < 4; i += 1) {
        const a = ask(await host.call("media_render", { ...scene(),
          ...draft }));
        const n = (await jobs(r)).filter((j: any) =>
          j.stepId.startsWith("render-draft") && j.state !== "failed");
        if (!a.ok) {
          expect(said(a)).toMatch(/^over-quota: this piece has had 12 of 12/);
          expect(n).toHaveLength(12);
          return;
        }
      }
    }
    throw new Error("the piece bound did not hold");
  });
  it("does not count a final whose analysis failed", async () => {
    const r = await t9Rig({ media: { noAnalysis: true },
      renders: { stills: 1, draft: 1, final: 1 } });
    const { host } = await maker(r);
    const a = ask(await host.call("media_render", { ...scene(), ...final }));
    expect(a.ok).toBe(true);
    expect(a.output.kept).toBe(false);
    expect(a.output.renderAgain).toMatch(/render the final again/);
    const b = ask(await host.call("media_render", { ...scene(), ...final }));
    expect(said(b)).not.toMatch(/over-quota/);
    expect((await jobs(r)).map((j: any) => j.state))
      .toEqual(["failed", "failed"]);
  });
  it("does not write a swept job back to succeeded", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    r.media.options.during = async () => {
      r.media.options.during = undefined;
      r.host.test.clock.advance(16 * 60_000);
      await host.call("media_render", scene({ source: "<again>" }));
    };
    const a = ask(await host.call("media_render", scene()));
    expect(said(a)).toMatch(/cleared as stale/);
    const states = (await jobs(r)).map((j: any) => j.state).sort();
    expect(states).toEqual(["failed", "succeeded"]);
  });
  void stored;
});

describe("paths", () => {
  const bad = async (files: { path: string; text: string }[]) => {
    const r = await t9Rig();
    const { host } = await maker(r);
    expect(said(ask(await host.call("media_render", scene({ files })))))
      .toMatch(/^bad-input/);
  };
  it("refuses dot segments, trailing slashes and case twins", async () => {
    await bad([{ path: "./index.html", text: "1" }]);
    await bad([{ path: "a/./b.js", text: "1" }, { path: "a/b.js",
      text: "2" }]);
    await bad([{ path: "A.js", text: "1" }, { path: "a.js", text: "2" }]);
    await bad([{ path: ".", text: "1" }]);
    await bad([{ path: "a/", text: "1" }]);
    await bad([{ path: "Index.HTML", text: "1" }]);
    await bad([{ path: ".hidden", text: "1" }]);
  });
  it("takes plain nested paths", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    expect(ask(await host.call("media_render", scene({ files: [
      { path: "kit/core.js", text: "1" }, { path: "a_b-c.v2.js",
        text: "2" }] }))).ok).toBe(true);
  });
});

describe("the files the renderer names", () => {
  it("refuses a ref of another kind of file", async () => {
    const r = await t9Rig({ media: { foreignRef: true } });
    const { host } = await maker(r);
    expect(said(ask(await host.call("media_render", scene()))))
      .toMatch(/^internal/);
    expect((await jobs(r))[0].state).toBe("failed");
  });
});

describe("the hold for any deliverable that cites a final", () => {
  it("holds a design deliverable's video row too", async () => {
    const r = await t9Rig({ viewer: { deaf: true } });
    const { host } = await maker(r);
    const o = ask(await host.call("media_render", { ...scene(), ...final }))
      .output;
    const s = submission("design-deliverable", 1, "draft", "demo-bakery",
      true);
    const body = s.document.body as any;
    body.assets.files[0].mediaType = "video";
    body.assets.files[0].fileHash = o.fileHash;
    const d = await r.run("graphic-designer", "design-deliverable");
    expect(said(ask(await d.host.call("artifact_submit", s))))
      .toMatch(/^not-rendered: the viewer did not answer: .*summary\.limits/);
    const qs = o.checks.heldForClient as string[];
    body.summary.limits = qs.map((q) => `viewer not answered: ${q}`)
      .join(" ").slice(0, 500);
    const again = await r.run("graphic-designer", "design-deliverable");
    const a = ask(await again.host.call("artifact_submit", s));
    expect(a.ok, a.message).toBe(true);
  });
  it("refuses a design video row with no hash", async () => {
    const r = await t9Rig();
    const s = submission("design-deliverable", 1, "draft", "demo-bakery",
      true);
    (s.document.body as any).assets.files[0].mediaType = "video";
    const d = await r.run("graphic-designer", "design-deliverable");
    expect(said(ask(await d.host.call("artifact_submit", s))))
      .toMatch(/^not-rendered/);
  });
});

describe("the words of the hold say why the viewer held it back", () => {
  it("names a problem the viewer found, not a missing answer", async () => {
    const r = await t9Rig({ viewer: { deaf: true, firstFrame: "problem" } });
    const { host } = await maker(r);
    const o = ask(await host.call("media_render", { ...scene(), ...final }))
      .output;
    const s = submission("design-deliverable", 1, "draft", "demo-bakery",
      true);
    const body = s.document.body as any;
    body.assets.files[0].mediaType = "video";
    body.assets.files[0].fileHash = o.fileHash;
    const qs = o.checks.heldForClient as string[];
    const words = (f: (q: string) => string) =>
      qs.map(f).join(" ").slice(0, 600);
    body.summary.limits = words((q) => `viewer not answered: ${q}`);
    const d = await r.run("graphic-designer", "design-deliverable");
    const m = said(ask(await d.host.call("artifact_submit", s)));
    expect(m).toMatch(/the viewer found a problem: first-frame-stops-a-scroll/);
    body.summary.limits = words((q) => q === "first-frame-stops-a-scroll"
      ? `the viewer found a problem: ${q}` : `viewer not answered: ${q}`);
    const again = await r.run("graphic-designer", "design-deliverable");
    const a = ask(await again.host.call("artifact_submit", s));
    expect(a.ok, a.message).toBe(true);
  });
});

describe("sound questions on a file with a sound track", () => {
  const ask8 = async (media: object, viewer: object) => {
    const r = await t9Rig({ media, viewer });
    const { host } = await maker(r);
    return ask(await host.call("media_render", { ...scene(), ...final }))
      .output.checks.heldForClient as string[];
  };
  it("holds not-applicable sound questions when there is sound", async () => {
    const held = await ask8({ audio: true }, { soundNotApplicable: true });
    expect(held.sort()).toEqual(["lips-and-sound", "music-mood-and-tempo",
      "names-and-prices-said", "voice-tone"]);
  });
  it("accepts them when the file has no sound", async () => {
    expect(await ask8({}, { soundNotApplicable: true })).toEqual([]);
  });
});

describe("failures of the ports", () => {
  const with_ = async (patch: (p: any) => void, run = true) => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const ports = r.ports as any;
    patch(ports);
    return run ? ask(await host.call("media_render", scene())) : null;
  };
  it("refuses when the clock is down", async () => {
    const a = await with_((p) => {
      p.clock = { ...p.clock, now: async () => ({ ok: false,
        code: "unavailable", message: "down" }) };
    });
    expect(said(a!)).toMatch(/^facts-unreadable/);
  });
  it("refuses, and keeps no job, when the store fails", async () => {
    const a = await with_((p) => {
      p.store.transaction = async () => ({ ok: false,
        code: "transaction-failed", message: "boom" });
    });
    expect(said(a!)).toMatch(/^store-failed/);
  });
  it("ends the job when Files cannot keep the source", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    r.ports.files.put = async () => ({ ok: false,
      code: "invalid-input", message: "no space" }) as any;
    expect(said(ask(await host.call("media_render", scene()))))
      .toMatch(/^store-failed/);
    expect((await jobs(r))[0].state).toBe("failed");
    expect(r.media.log).toHaveLength(0);
  });
  it("copes with a viewer that throws, and says it is not available",
    async () => {
      const r = await t9Rig({ viewer: { throws: true } });
      const { host } = await maker(r);
      const a = ask(await host.call("media_render", { ...scene(), ...final }));
      expect(a.ok).toBe(true);
      expect(a.output.checks.viewer).toBe("not-available");
      expect(a.output.checks.heldForClient).toHaveLength(11);
    });
});

describe("intake text", () => {
  it("withholds a stored string that could be a card number", async () => {
    const r = await t9Rig();
    await r.ports.store.create("demo-bakery", "intake", { client:
      "demo-bakery", files: [], socialLinks: [], notesData:
      "pay 4111 1111 1111 1111 please", submittedAt:
      "2026-12-06T09:00:00Z" });
    const { host } = await r.run("client-onboarding", "client-brief", null);
    const a = ask(await host.call("intake_read", {}));
    expect(JSON.stringify(a)).not.toMatch(/4111/);
    expect(a.output.intake.notesData).toMatch(/withheld/);
    expect(a.output.asData).toBe(true);
  });
});
void marketingToolHost;
