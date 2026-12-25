// LEDGER 5dv: the client's examples in what each service's maker is
// given, through the host's own brief and profile steps.
import { describe, expect, it } from "vitest";
import { adsMaker } from "../src/ads-maker";
import { profileDoors, profiled, profileRecords }
  from "../src/client-profile";
import { CLIENT, freshDb, host } from "./kit";

async function world(service: string, benchmarks: object[]) {
  const h = await host(await freshDb());
  await h.ports.store.transaction(CLIENT, async (tx) => {
    const at = "2026-12-20T08:00:00Z";
    const r = await tx.create(CLIENT, "intake-chat", { client: CLIENT,
      order: "o1", service: service as "website", status: "open",
      scenario: null, turns: [], benchmarks: benchmarks as never,
      brief: {}, briefVersion: 0, uploads: [], study: null, floor: {},
      ready: false, startedAt: at });
    if (!r.ok) throw new Error(r.message);
    return r;
  });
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
