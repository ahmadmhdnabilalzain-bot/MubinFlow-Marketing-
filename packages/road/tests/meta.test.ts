// Where the road cannot take Instagram: two parts that do not fit.
import { afterAll, describe, expect, it } from "vitest";
import { freshDb } from "../../host-prod/tests/kit";
import { ROAD_CONFIG, openWorld } from "../src";

describe("Meta on the production host", () => {
  it("cannot be signed in: the host gives connect-meta no return "
    + "address", async () => {
    const w = await openWorld({ db: await freshDb(),
      start: "2026-12-07T05:00:00.000Z", config: { ...ROAD_CONFIG,
        connectors: { ...ROAD_CONFIG.connectors, meta: { on: true,
          app: { idSecret: "meta-id", secretSecret: "meta-secret" } } } } });
    afterAll(() => w.stop());
    const si = (w.h.built.signIn as Record<string, any>)["meta"];
    const a = await si.address("some-client", { platform: "instagram",
      redirectUri: "https://app.example.test/connect/meta",
      seat: "seat-owner-1" });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("not one that was allowed");
  });
});
