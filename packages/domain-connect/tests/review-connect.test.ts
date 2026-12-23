import { describe, expect, it } from "vitest";
import {
  marketingEndLogin, marketingKeepLogin, marketingSweepLogins,
} from "../src/assisted-login";
import { marketingRunAssisted } from "../src/assisted-run";
import { loadGrant } from "../src/connect-book";
import { marketingGrantState } from "../src/grant";
import type { GuideRecord } from "../src/guide-types";
import type { PageRow } from "../src/assisted-page";
import { C, D, fakePage, PASS, RECS, USER, world } from "./assisted-kit";
import { NOW } from "./kit";

const START = "https://dash.cloudflare.com/login";
async function run(rows: PageRow[], want: readonly GuideRecord[]) {
  const page = fakePage(START);
  let first = true;
  const real = page.rows;
  page.rows = async () => {
    if (!first) return [...rows, ...await real()];
    first = false;
    return rows;
  };
  await marketingRunAssisted({ page, provider: "cloudflare",
    startUrl: START, login: { user: USER, pass: PASS },
    askCode: async () => null, now: () => NOW,
    keepShot: async () => "s", openTicket: async () => {} }, D, want);
  return page.calls;
}

describe("review-assisted: an address record already there", () => {
  it("does not stop a run whose several records are all ours", async () => {
    const many = ["192.0.2.10", "192.0.2.11"].map((value) =>
      ({ type: "A" as const, name: "@", value, ttl: 3600 }));
    const there = many.map((r) => ({ type: "A", name: D, value: r.value }));
    expect(await run(there, many)).toContain("click Save");
  });
  it("reads a name written with a final dot as the same value",
    async () => {
      const there = [{ type: "CNAME", name: "www",
        value: "Site.host.test." }];
      expect(await run(there, RECS)).toContain("click Save");
    });
});

describe("review-login: a login that cannot be deleted", () => {
  it("is still ended at once, and tried again by the sweep", async () => {
    const w = await world();
    const k = await marketingKeepLogin(w.deps(), { client: C, job: w.job,
      domain: D, provider: "cloudflare", user: USER, pass: PASS });
    if (!k.ok) throw new Error(k.message);
    const stuck = { ...w.secrets, forget: async () => ({ ok: false as const,
      code: "platform-error" as const, message: "down" }) };
    const down = { ...w.deps(),
      secrets: stuck as unknown as typeof w.secrets };
    const end = await marketingEndLogin(down, C, w.job, "client-withdrew");
    expect(end.ok).toBe(false);
    const g = (await loadGrant(w.deps().env, C, k.grant.id))!;
    expect(marketingGrantState(g, NOW)).toBe("revoked");
    expect(await marketingSweepLogins(down, C)).toEqual([]);
    expect(await marketingSweepLogins(w.deps(), C)).toEqual([w.job]);
    expect((await w.secrets.open(C, k.grant.secretRef!,
      w.deps().adapter)).ok).toBe(false);
  });
});
