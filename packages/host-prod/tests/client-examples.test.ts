// LEDGER 5dv: the client's examples in what each service's maker is
// given, through the host's own brief and profile steps.
import { describe, expect, it } from "vitest";
import { adsMaker } from "../src/ads-maker";
import { searchDoors } from "../src/search-doors";
import { sheetOfIntake } from "../src/logo-host";
import { adSigner } from "../src/ads-maker";
import { profileDoors, profiled, profileRecords }
  from "../src/client-profile";
import { CLIENT, freshDb, host } from "./kit";

async function world(service: string, benchmarks: object[]) {
  const h = await host(await freshDb());
  const done = await h.ports.store.transaction(CLIENT, async (tx) => {
    const at = "2026-12-20T08:00:00Z";
    const r = await tx.create(CLIENT, "intake-chat", { client: CLIENT,
      order: "o1", service: service as "website", status: "open",
      scenario: null, turns: [], benchmarks: benchmarks as never,
      brief: {}, briefVersion: 0, uploads: [], study: null, floor: {},
      ready: false, startedAt: at });
    if (!r.ok) throw new Error(r.message);
    return r;
  });
  // a record the store refuses must fail here, not read as "no example"
  if (!done.ok) throw new Error(done.message);
  return h;
}
const EXAMPLE = [{ handle: "@demo.shop", platform: "instagram",
  like: "the warm tone" }];

describe("the client's examples reach the makers", () => {
  it.each(["organic-social", "paid-social", "logo-identity", "website",
    "search-optimisation"])("%s brief holds them", async (service) => {
    const h = await world(service, EXAMPLE);
    const b = await profiled(profileRecords(h), h.ports.store, CLIENT,
      { languages: ["en"] }, "o1");
    expect((b as { clientExamples?: string }).clientExamples)
      .toMatch(/@demo\.shop.*the warm tone[\s\S]*If you judge/);
    await h.close();
  }, 60_000);
  it("says the client named none, and goes on", async () => {
    const h = await world("organic-social", []);
    const b = await profiled(profileRecords(h), h.ports.store, CLIENT,
      { languages: ["en"] }, "o1");
    expect((b as { clientExamples?: string }).clientExamples)
      .toMatch(/named no example/);
    await h.close();
  }, 60_000);
  it("puts them in the search writer's block", async () => {
    const h = await world("search-optimisation", EXAMPLE);
    expect(await profileDoors(h).services["search-optimisation"](CLIENT))
      .toMatch(/the warm tone/);
    await h.close();
  }, 60_000);
  it("puts them in the ad writer's task", async () => {
    const h = await world("paid-social", EXAMPLE);
    let task = "";
    const make = adsMaker({ ask: async (a) => { task = a.task; return ""; },
      brief: async (c, o) => await profiled(profileRecords(h),
        h.ports.store, c, { business: "Demo", sector: "cafe", goals: "g",
          tone: "warm", languages: ["en"] }, o) as never,
      form: async () => ({ client: CLIENT, goal: "sales",
        emirates: ["dubai"], languages: ["en"] }) as never });
    await make(CLIENT, "o1", { platforms:
      [{ platform: "instagram" }] } as never).catch(() => undefined);
    expect(task).toMatch(/@demo\.shop.*the warm tone/);
    await h.close();
  }, 60_000);
});

describe("the search judges read them too", () => {
  it("the approver, the answer and the ruler", async () => {
    const tasks: string[] = [];
    const ports = searchDoors({ out: "/tmp/x", now: () => "2026-12-25",
      store: {} as never,
      profile: async (c) => `warm tone of ${c}`,
      ask: async (a) => { tasks.push(a.task); return "{}"; } });
    const set = { site: "https://example.com", items: [] } as never;
    const talk = { ruler: "head", turns: [] } as never;
    await ports.approve(set, "senior", undefined, CLIENT)
      .catch(() => undefined);
    await ports.answer!(set, "open", CLIENT).catch(() => undefined);
    const seen = { brief: "b", client: "c", work: "w" };
    await ports.rule!(set, talk, seen, CLIENT).catch(() => undefined);
    expect(tasks).toHaveLength(3);
    for (const t of tasks) expect(t).toContain(`warm tone of ${CLIENT}`);
  });
});

// the answer as the chat stores it when only a name is known
const NAMED = [{ named: "Atlas Jewellers", like: "the slow pictures" }];

describe("a stored answer reaches the logo design calls", () => {
  it("rides in the design brief beside the form's answers", async () => {
    const h = await world("logo-identity", NAMED);
    await h.ports.store.transaction(CLIENT, async (tx) => {
      const r = await tx.get(CLIENT, "intake-chat",
        `${CLIENT}/logo-identity`);
      if (!r.ok) throw new Error(r.message);
      const said = (value: string) => ({ value, at: "2026-12-20T08:00:00Z" });
      const w = await tx.replace(CLIENT, "intake-chat", { ...r.record,
        sector: "hospitality", floor: Object.fromEntries(Object.entries({
          names: "Demo Cafe", language: "English", publicPhone:
            "+971 4 555 0182", publicEmail: "o@demo.example",
          publicAddress: "Dubai", about: "A cafe", services: "coffee",
          legalName: "Demo Cafe", contact: "Sam, owner",
        }).map(([k, v]) => [k, said(v)])) }, r.version);
      if (!w.ok) throw new Error(w.message);
      return w;
    });
    const made = await sheetOfIntake(h, CLIENT);
    if (!made.ok) throw new Error(made.missing.join());
    expect((made.brief as { clientExamples?: string }).clientExamples)
      .toMatch(/Atlas Jewellers.*the slow pictures/);
    await h.close();
  }, 60_000);
});

// the ad's signer is asked on the client's own brief, not the signed one
describe("the creative director who signs an ad", () => {
  it("reads the examples: never copied, ours above", async () => {
    const h = await world("paid-social", NAMED);
    const seen: string[] = [];
    const signer = adSigner(async (a) => {
      seen.push(`${a.role}\n${a.system}\n${a.task}`);
      return '{"verdict":"clear","why":"ours is above"}';
    }, async (c, o) => await profiled(profileRecords(h), h.ports.store, c,
      { business: "Demo", sector: "cafe", goals: "g", tone: "warm",
        languages: ["en"] }, o) as never, async () => new Uint8Array(),
        async () => ({ waits: "none" }));
    await signer.read("creative-director")({ role: "creative-director",
      question: "Sign it?", material: await signer.about(CLIENT, "o1") });
    expect(seen[0]).toMatch(/^creative-director/);
    for (const words of ["Atlas Jewellers", "the slow pictures",
      "is ours above"]) expect(seen[0]).toContain(words);
    await h.close();
  }, 60_000);
});
