// The client's login is kept sealed, opened only for the hosting tool,
// and gone when the live check passes, when the job ends, or at 24
// hours (LEDGER 4np). Planted faults, each seen failing then removed:
// an expiry check skipped in `marketingOpenLogin`; `forget` left out of
// `marketingEndLogin`; `validForHours` set to 48.
import { describe, expect, it } from "vitest";
import {
  marketingEndLogin, marketingKeepLogin, marketingOpenLogin,
  marketingSweepLogins, MARKETING_LOGIN_HOURS,
} from "../src";
import { loadGrant } from "../src/connect-book";
import { C, D, PASS, USER, world } from "./assisted-kit";
import { hours, NOW } from "./kit";

const input = (job: string, o: object = {}) => ({ client: C, job,
  domain: D, provider: "GoDaddy", user: USER, pass: PASS, ...o });
const dump = async (w: Awaited<ReturnType<typeof world>>) =>
  JSON.stringify([await w.store.list(C, "job-grant"),
    await w.store.list(C, "job-history"),
    await w.store.list(C, "job-dns-change")]);

describe("the login is sealed and kept for 24 hours", () => {
  it("is in no record in the clear, and opens for the tool only",
    async () => {
      const w = await world();
      const k = await marketingKeepLogin(w.deps(), input(w.job));
      if (!k.ok) throw new Error(k.message);
      expect(MARKETING_LOGIN_HOURS).toBe(24);
      expect(k.grant.method).toBe("assisted-login");
      expect(Date.parse(k.grant.expiresAt as string) - NOW.getTime())
        .toBe(24 * 3_600_000);
      const all = await dump(w);
      expect(all).not.toContain(PASS);
      expect(all).not.toContain(USER);
      const o = await marketingOpenLogin(w.deps(), C, w.job);
      expect(o.ok && o.login).toEqual({ user: USER, pass: PASS });
      // without the adapter capability the Secrets port refuses
      const stolen = await w.secrets.open(C, k.grant.secretRef as string,
        {} as never);
      expect(stolen.ok).toBe(false);
    });
  it("refuses a provider it has no pages for, and an empty login",
    async () => {
      const w = await world();
      const a = await marketingKeepLogin(w.deps(),
        input(w.job, { provider: "Namecheap" }));
      expect(a.ok ? "" : a.code).toBe("no-assisted-path");
      const b = await marketingKeepLogin(w.deps(),
        input(w.job, { pass: "" }));
      expect(b.ok ? "" : b.code).toBe("bad-login");
      expect(await w.store.list(C, "job-grant")).toMatchObject(
        { records: [] });
    });
});

describe("the login does not outlive its job or 24 hours", () => {
  it("is refused and destroyed once 24 hours have gone", async () => {
    const w = await world();
    const k = await marketingKeepLogin(w.deps(), input(w.job));
    if (!k.ok) throw new Error(k.message);
    const late = await marketingOpenLogin(w.deps(hours(24)), C, w.job);
    expect(late.ok ? "" : late.code).toBe("login-ended");
    const g = await loadGrant(w.deps().env, C, k.grant.id);
    expect(g?.secretRef).toBeUndefined();
    const gone = await w.secrets.open(C, k.grant.secretRef as string,
      w.h.capabilities.adapter);
    expect(gone.ok).toBe(false);
  });
  it("is destroyed when the live check passes or the job ends",
    async () => {
      const w = await world();
      const k = await marketingKeepLogin(w.deps(), input(w.job));
      if (!k.ok) throw new Error(k.message);
      await marketingEndLogin(w.deps(), C, w.job, "checked-live");
      const gone = await w.secrets.open(C, k.grant.secretRef as string,
        w.h.capabilities.adapter);
      expect(gone.ok).toBe(false);
      const again = await marketingOpenLogin(w.deps(), C, w.job);
      expect(again.ok).toBe(false);
      // ending twice is harmless
      expect((await marketingEndLogin(w.deps(), C, w.job,
        "job-ended")).ok).toBe(true);
    });
  it("is swept at 24 hours with no one asking", async () => {
    const w = await world();
    const k = await marketingKeepLogin(w.deps(), input(w.job));
    if (!k.ok) throw new Error(k.message);
    expect(await marketingSweepLogins(w.deps(hours(23)), C)).toEqual([]);
    expect(await marketingSweepLogins(w.deps(hours(25)), C))
      .toEqual([w.job]);
    const gone = await w.secrets.open(C, k.grant.secretRef as string,
      w.h.capabilities.adapter);
    expect(gone.ok).toBe(false);
  });
});
