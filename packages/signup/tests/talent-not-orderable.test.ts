// LEDGER 4wc, 4so: talent signs up at launch, but no client can order
// UGC, influencer or shoot work yet. This fails if one becomes
// orderable.
import { describe, expect, it } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { PERIOD, signedUp, world } from "./kit";

const TALENT = ["ugc", "ugc-creator", "influencer", "photography",
  "videography", "photo-shoot", "video-shoot", "shoot", "creator-film"];

describe("a client cannot order talent work", () => {
  it("none of it is on the list of services a client may pick", () => {
    const on = MARKETING_SIGNUP_SERVICES as readonly string[];
    for (const s of TALENT) expect(on).not.toContain(s);
  });
  it("the order step refuses each of them", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    for (const s of TALENT) {
      const r = await w.flow.choose(client, "standard", PERIOD, s);
      expect(r, s).toMatchObject({ ok: false });
      expect(["bad-service", "service-coming"]).toContain(
        (r as { code: string }).code);
    }
    const jobs = await w.host.ports.store.list(client, "job");
    expect(jobs.ok && jobs.records.length).toBe(0);
  });
});
