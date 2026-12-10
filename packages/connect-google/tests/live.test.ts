// One live proof for each adapter. These call Google and may spend
// money from the account whose key is in the environment, so they
// run only when MARKETING_GOOGLE_LIVE=1. They are not run in the
// build. Keys come from the environment (GOOGLE_API_KEY), never a
// file; output goes outside the repository (MARKETING_GOOGLE_OUT).
// With MARKETING_GOOGLE_RELAY set, the calls go through the relay.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cityById, leafById } from "@payroll/marketing-field-library";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { pageSpeed, placesSource, relayBase, youtubeFigures } from "../src";
import type { GoogleOptions, Service } from "../src";

const live = process.env.MARKETING_GOOGLE_LIVE === "1";
const d = describe.skipIf(!live);
const out = process.env.MARKETING_GOOGLE_OUT ?? "";
const save = (n: string, v: unknown) => out
  && writeFileSync(`${out}/google-${n}.json`, JSON.stringify(v, null, 2));

async function wired(): Promise<GoogleOptions> {
  const host = marketingMemoryHost();
  const cap: any = marketingMintCapabilities({}, ["google"]);
  const slots: any = {};
  for (const s of ["places", "youtube", "pagespeed"] as Service[]) {
    const v = process.env.GOOGLE_API_KEY;
    const r: any = v ? await host.ports.secrets.seal("operator",
      { purpose: "google", value: v }) : null;
    slots[s] = { name: `google-${s}-key`, ...(r ? { ref: r.ref } : {}) };
  }
  const on = process.env.MARKETING_GOOGLE_HEADER === "1";
  // With MARKETING_GOOGLE_RELAY set, the calls go to the relay, which
  // holds the key; no key is read here.
  const relay = relayBase();
  return { keys: { secrets: host.ports.secrets, cap: cap.capabilities
    .adapter, holder: "operator", slots },
  headerRead: { youtube: on, pagespeed: on },
  ...(relay ? { relay } : {}) };
}

d("live: one call for each adapter", () => {
  it("one field and city through Places", async () => {
    const src = placesSource(await wired());
    const leaf = leafById(process.env.MARKETING_GOOGLE_LEAF ?? "")
      ?? undefined;
    expect(leaf).toBeDefined();
    const c = await src.gather(leaf!, cityById("dubai")!,
      new Date().toISOString().slice(0, 10));
    save("places", c);
    expect(c.places.length).toBeGreaterThan(0);
  });
  it("one channel through YouTube", async () => {
    const f = youtubeFigures({ ...(await wired()),
      now: () => new Date().toISOString() });
    const h = process.env.MARKETING_GOOGLE_CHANNEL ?? "";
    const a: any = await f.account("proof", { platform: "youtube",
      handle: h });
    const p: any = await f.posts("proof", { platform: "youtube",
      handle: h, since: "2020-01-01T00:00:00Z", max: 10 });
    save("youtube", { a, p });
    expect(a.ok).toBe(true);
  });
  it("one address through PageSpeed", async () => {
    const p = pageSpeed({ ...(await wired()),
      now: () => new Date().toISOString() });
    const r: any = await p.run("proof", { view: "mobile",
      address: process.env.MARKETING_GOOGLE_ADDRESS ?? "" });
    save("pagespeed", r);
    expect(r.ok).toBe(true);
  });
});
