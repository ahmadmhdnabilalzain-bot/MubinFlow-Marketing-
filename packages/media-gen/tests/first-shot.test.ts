// The gate before every paid call (LEDGER 4eb): each refusal, a ticket
// that lets one call through, a call with no ticket that reaches no
// provider, and a scan that no adapter is called around the gate.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { ShotSpec } from "../../marketing/src/marketing";
import {
  createFirstShot, elevenTools, emptyContinuity, planFilm,
} from "../src";
import { addDraft } from "../src/lock-registry";
import { gateIsOpen } from "../src/route-guard";
import {
  CLIENT, falQueue, request, rig, scripted, sheet,
} from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

const ALL = ["brief", "colours", "words", "sizes", "rights"] as const;
const spec = (o: Partial<ShotSpec> = {}): ShotSpec => ({ piece: "p1",
  asset: "still-one", agent: "generation-specialist", service: "logo",
  kind: "picture", provider: "fal", model: "nano_banana_3",
  prompt: "A loaf on a wooden table, warm side light", size: "1080x1080",
  references: [], confirmed: [...ALL], ...o });
// What a host that has the owner's go-ahead supplies. Only a test
// builds this: no source file opens the gate (4fj).
const ALL_CLEARED = { providers: new Proxy({}, { get: () => (
  { cleared: true }) }) } as never;
const GO = { gateOpen: () => true, brief: () => "brief-1",
  clearance: ALL_CLEARED };
const gate = (d: object = {}) => createFirstShot({ ...GO, ...d });
const said = (a: any) => (a.missing ?? []).join(" | ");

describe("the gate: every refusal names what is missing", () => {
  it("passes a complete, confirmed, free-checked spec", async () => {
    const g = gate();
    expect(await g.admit(CLIENT, spec())).toMatchObject({ ok: true });
    expect(g.open()).toBe(1);
  });
  it("refuses an unconfirmed need and a missing size", async () => {
    const a: any = await gate().admit(CLIENT, spec({
      confirmed: ["brief"], size: "" }));
    expect(a.ok).toBe(false);
    expect(said(a)).toMatch(/colours confirmed/);
    expect(said(a)).toMatch(/rights confirmed/);
    expect(said(a)).toMatch(/size or length/);
    expect(a.message).toMatch(/nothing was sent/);
  });
  it("refuses a prompt that asks for words on screen", async () => {
    const a: any = await gate().admit(CLIENT, spec({
      prompt: "A loaf with subtitles along the bottom" }));
    expect(said(a)).toMatch(/words on screen/);
  });
  it("refuses cheap rows and any 4K size",
    async () => {
      const g = gate();
      expect(said(await g.admit(CLIENT, spec({ model: "x-flash" }))))
        .toMatch(/not used for client work/);
      expect(said(await g.admit(CLIENT, spec({ size: "4K" }))))
        .toMatch(/4K is not made/);
    });
  it("refuses a rule break from the rule table", async () => {
    const g = gate({ rules: () => ({ model: "happy_wan",
      mode: "t2v", media: { images: 2 } }) });
    expect(said(await g.admit(CLIENT, spec({ kind: "film-from-words" }))))
      .toMatch(/images-count/);
  });
  it("refuses a film that uses an unlocked asset", async () => {
    const d: any = addDraft([], "flask", "product", "plain");
    const shots = [{ id: "s1", products: ["flask"] } as never];
    const g = gate({ locks: () => ({ registry: d.registry,
      shots }) });
    expect(said(await g.admit(CLIENT, spec()))).toMatch(/draft|unlocked/);
    const none = gate({ locks: () => ({ registry: [],
      shots }) });
    expect(said(await none.admit(CLIENT, spec())))
      .toMatch(/not in the registry/);
  });
  it("refuses a model off the allow-list, picture or film (4pa, 4pc)",
    async () => {
      const g = gate();
      for (const o of [{ model: "gpt-image-2.6-sunburst" },
        { model: "gemini-nano-banana-2.1" },
        { kind: "film-from-still", provider: "higgsfield",
          model: "bytedance/seedance-2.5/image-to-video",
          references: ["still-one"] },
        { kind: "film-from-still", provider: "higgsfield",
          model: "alibaba/happy-wan-prime/image-to-video" }]) {
        expect(said(await g.admit(CLIENT, spec(o))), JSON.stringify(o))
          .toMatch(/not an allowed (picture|video) model/);
      }
      expect((await g.admit(CLIENT, spec({ kind: "film-from-still",
        references: ["still-one"], provider: "higgsfield",
        model: "muse_video_2_0" }))).ok).toBe(true);
    });
  it("refuses a route that is not the best one (4db)", async () => {
    const g = gate({ best: () => ({ provider: "openai",
      model: "gpt-image-2.6-sunburst" }) });
    expect(said(await g.admit(CLIENT, spec()))).toMatch(/best route/);
  });
});

describe("the gate: no ticket, no paid call", () => {
  const base = async (g = gate()) => {
    const s = falQueue();
    const r = await rig({ firstShot: g, http: s.http,
      mayLeave: async () => true });
    const ref = await sheet(r, { kind: "image",
      prompt: "A loaf on a wooden table" });
    const ask = request("image", { requestSheet: ref, piece: "p1",
      stepId: "still-one" } as never);
    return { r, s, ask };
  };
  it("refuses a generate with no ticket and sends nothing", async () => {
    const { r, s, ask } = await base();
    const out: any = await r.media.generate(CLIENT, ask);
    expect(out.ok).toBe(false);
    expect(out.message).toMatch(/no confirmed ticket/);
    expect(s.seen).toHaveLength(0);
  });
  it("lets one call through a ticket, and a second is refused",
    async () => {
      const g = gate();
      const { r, s, ask } = await base(g);
      expect((await g.admit(CLIENT, spec())).ok).toBe(true);
      const one: any = await r.media.generate(CLIENT, ask);
      expect(one.ok).toBe(true);
      const calls = s.seen.length;
      const two: any = await r.media.generate(CLIENT, ask);
      expect(two.ok).toBe(false);
      expect(s.seen).toHaveLength(calls);
    });
  it("refuses a routed tool with no ticket before a key opens",
    async () => {
      const s = scripted();
      const r = await rig({ firstShot: gate(), http: s.http,
        mayLeave: async () => true });
      const out: any = await elevenTools(r.opts).speak(CLIENT,
        { text: "Hello there, a short line", model: "eleven_v4",
          voiceId: "abcdefgh1234", language: "en",
          format: "mp3_44100_128", planId: "plan-call-1" } as never);
      expect(out.ok).toBe(false);
      expect(out.message).toMatch(/no confirmed ticket/);
      expect(s.seen).toHaveLength(0);
    });
});

describe("no adapter is reached around the gate", () => {
  const src = join(import.meta.dirname, "../src");
  const files = readdirSync(src).filter((f) => f.endsWith(".ts"))
    .map((f) => [f, readFileSync(join(src, f), "utf8")] as const);
  it("calls an adapter's generate only where a ticket is taken", () => {
    const callers = files.filter(([, t]) =>
      /\b(adapter|higgsfield)\.generate\(/.test(t)).map(([f]) => f);
    expect(callers.sort()).toEqual(["index.ts"]);
    for (const f of callers) {
      expect(files.find(([n]) => n === f)![1]).toMatch(/firstShot\.consume/);
    }
  });
  it("opens a routed tool's key only through the guard that takes one",
    () => {
      const guard = files.find(([f]) => f === "route-guard.ts")![1];
      expect(guard).toMatch(/firstShot\.consume/);
      const free = files.filter(([, t]) => /free: true/.test(t))
        .map(([f]) => f);
      expect(free).toEqual(["route-eleven.ts"]);
    });
  it("reads speech to text only through a ticket", () => {
    const stt = files.find(([f]) => f === "stt-run.ts")![1];
    expect(stt.match(/firstShot\.consume/g)).toHaveLength(2);
  });
});

const GATE_FILE = join(import.meta.dirname, "../../../org/gate.json");

describe("the paid-generation gate is closed (4fj)", () => {
  it("refuses a complete, cleared, briefed spec when the gate is shut",
    async () => {
      const g = createFirstShot({ brief: () => "brief-1",
        clearance: ALL_CLEARED });
      const a: any = await g.admit(CLIENT, spec());
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/gate is closed/);
      expect(g.open()).toBe(0);
    });
  it("reads closed from org/gate.json, and nothing here opens it", () => {
    expect(JSON.parse(readFileSync(GATE_FILE, "utf8")).paidGeneration)
      .toBe("closed");
  });
  it("lets no source file open the gate", () => {
    const src = join(import.meta.dirname, "../src");
    for (const f of readdirSync(src).filter((n) => n.endsWith(".ts"))) {
      expect(readFileSync(join(src, f), "utf8"), f)
        .not.toMatch(/gateOpen:\s*\(\)\s*=>\s*true/);
    }
  });
});

describe("no paid test run before the build is confirmed (4eu)", () => {
  it("refuses every cleared provider and every kind while the real "
    + "gate file is closed, and sends nothing", async () => {
    for (const provider of ["google", "higgsfield"]) {
      for (const kind of ["picture", "film-from-words", "voice"]) {
        const g = createFirstShot({ brief: GO.brief,
          clearance: ALL_CLEARED });
        const a: any = await g.admit(CLIENT, spec({ provider, kind }));
        expect(a.ok, `${provider} ${kind}`).toBe(false);
        expect(said(a), `${provider} ${kind}`).toMatch(/gate is closed/);
        expect(g.open()).toBe(0);
      }
    }
  });
  it("counts anything but the exact word open as closed", () => {
    for (const v of ["Open", "opened", "", "true", "yes"]) {
      expect(gateIsOpen({ paidGeneration: v }), v).toBe(false);
    }
    expect(gateIsOpen({ paidGeneration: "open" })).toBe(true);
  });
});

describe("a provider not cleared is refused for a client (4cj)", () => {
  const go = (provider: string) => createFirstShot({
    gateOpen: GO.gateOpen, brief: GO.brief })
    .admit(CLIENT, spec({ provider }));
  it("refuses ElevenLabs and an unlisted provider by the real file",
    async () => {
      for (const p of ["elevenlabs", "openai", "nobody"]) {
        const a: any = await go(p);
        expect(said(a), p).toMatch(/not cleared for client work/);
      }
    });
  it("passes fal (4pa, 4pc) and Google (4jw, 4kr) by the real file",
    async () => {
      for (const p of ["fal", "google"]) {
        const a: any = await go(p);
        expect(a.ok, said(a)).toBe(true);
      }
    });
});

describe("a paid job with no client brief id is refused (4bt)", () => {
  it("refuses with no brief lookup, an empty id, or a blank one",
    async () => {
      for (const brief of [undefined, () => undefined, () => "",
        () => "  "]) {
        const g = createFirstShot({ gateOpen: GO.gateOpen,
          clearance: ALL_CLEARED, ...(brief ? { brief } : {}) });
        const a: any = await g.admit(CLIENT, spec());
        expect(said(a)).toMatch(/needs a client brief id/);
        expect(g.open()).toBe(0);
      }
    });
});

describe("a known character or studio property is refused (4as)", () => {
  it("refuses a prompt naming one, and passes a plain one", async () => {
    for (const w of ["Spider-Man swings past the bakery",
      "a Disney castle behind the loaf", "Darth Vader holds the jar"]) {
      const a: any = await gate().admit(CLIENT, spec({ prompt: w }));
      expect(said(a), w).toMatch(/known character or studio property/);
    }
    expect((await gate().admit(CLIENT, spec())).ok).toBe(true);
  });
});

describe("a film plan carries a product reference (4da)", () => {
  const sheetWith = () => { const c = emptyContinuity();
    c.products.push({ id: "jar", name: "Date jar",
      references: ["refs/jar.png"] }); return c; };
  const shot = { id: "s1", prompt: "a hand opens a door", seconds: 4 };
  it("refuses a client film where no shot shows the product", () => {
    const r: any = planFilm(sheetWith(), [shot], {} as never);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/carries no product reference/);
  });
  it("plans a film whose shot names the product, with its picture", () => {
    const c = sheetWith();
    const r: any = planFilm(c, [{ ...shot, products: ["jar"] }]);
    expect(r.shots[0].references.map((x: any) => x.file))
      .toContain("refs/jar.png");
  });
});
