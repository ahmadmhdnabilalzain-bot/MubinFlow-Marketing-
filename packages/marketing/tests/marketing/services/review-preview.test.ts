// A preview page with a query is the same page: an encoded slash in the
// query is data and climbs nowhere.
import { describe, expect, it } from "vitest";
import {
  marketingToolCheck,
} from "../../../src/marketing/services/toolhost-check";
import type {
  MarketingToolEnv,
} from "../../../src/marketing/services/toolhost-types";
import { CLIENT, m2aRig } from "./m2a-kit";

const BASE = "http://127.0.0.1:4100/pv_0123456789abcdef01234567/";

describe("site_check on a preview page with a query", () => {
  it("checks the page and its query", async () => {
    const r = await m2aRig();
    const urls: string[] = [];
    const env = { ports: r.ports, run: { client: CLIENT,
      agent: "web-developer", task: { id: "t1" }, step: {} }, opts: {
      check: { resolvePreview: async () => ({ ok: true, baseUrl: BASE }),
        run: async (o: { url: string }) => { urls.push(o.url);
          return { checks: [], pictures: [], frames: [], notes: [] }; } } }
    } as unknown as MarketingToolEnv;
    await marketingToolCheck(env, { preview: "pv_1",
      path: "/search?q=a%2Fb" } as never);
    expect(urls).toEqual([`${BASE}search?q=a%2Fb`]);
  });
});
