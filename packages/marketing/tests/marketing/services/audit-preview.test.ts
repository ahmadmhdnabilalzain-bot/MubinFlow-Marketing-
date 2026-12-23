// A preview page is checked under its own preview, and the speed test
// runs on the client's own pages only, not on a whole platform.
import { describe, expect, it } from "vitest";
import type { SiteCheckOptions, SiteCheckRun }
  from "@payroll/marketing-site-check";
import {
  marketingToolCheck,
} from "../../../src/marketing/services/toolhost-check";
import {
  marketingToolSpeed,
} from "../../../src/marketing/services/toolhost-speed";
import type {
  MarketingToolEnv,
} from "../../../src/marketing/services/toolhost-types";
import { CLIENT, m2aRig } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string };
const BASE = "http://127.0.0.1:4100/pv_0123456789abcdef01234567/";
const RUN: SiteCheckRun = { checks: [], pictures: [], frames: [],
  notes: [] };

async function env(agent: string, log: SiteCheckOptions[] = []) {
  const r = await m2aRig();
  await r.ports.store.create(CLIENT, "intake", { client: CLIENT, files: [],
    website: "https://bakery.example/", notesData: "",
    socialLinks: [{ platform: "instagram",
      url: "https://instagram.com/demo.bakery" }],
    submittedAt: "2026-12-06T09:00:00.000Z" } as never);
  return { ports: r.ports, run: { client: CLIENT, agent, task: { id: "t1" },
    step: {} }, opts: { speed: async () => ({ ok: true, report: {} }),
    check: { resolvePreview: async () => ({ ok: true, baseUrl: BASE }),
      run: async (o: SiteCheckOptions) => { log.push(o); return RUN; } } }
  } as unknown as MarketingToolEnv;
}

describe("site_check on a preview under a path", () => {
  it("keeps the page inside the preview", async () => {
    const log: SiteCheckOptions[] = [];
    const e = await env("web-developer", log);
    for (const path of [undefined, "/about"]) {
      await marketingToolCheck(e, { preview: "pv_1",
        ...(path ? { path } : {}) } as never);
    }
    expect(log.map((o) => o.url)).toEqual([BASE, `${BASE}about`]);
  });
  it("refuses a path that climbs out", async () => {
    const log: SiteCheckOptions[] = [];
    const e = await env("web-developer", log);
    for (const path of ["/../pv_other/", "/%2e%2e/pv_other/",
      "/a/..%2f..%2fpv_other"]) {
      const a = ask(await marketingToolCheck(e,
        { preview: "pv_1", path } as never));
      expect(a.message).toMatch(/^site-refused/);
    }
    expect(log).toHaveLength(0);
  });
});

describe("site_speed and a linked profile", () => {
  const speed = async (address: string) => ask(await marketingToolSpeed(
    await env("seo-specialist"),
    { client: CLIENT, address, view: "mobile" }));
  it("tests the linked profile and the site", async () => {
    for (const a of ["https://instagram.com/demo.bakery",
      "https://www.bakery.example/menu"]) {
      expect((await speed(a)).ok).toBe(true);
    }
  });
  it("refuses another profile of the same platform", async () => {
    const a = await speed("https://instagram.com/someone.else");
    expect(a.message).toMatch(/^source-refused/);
  });
});
