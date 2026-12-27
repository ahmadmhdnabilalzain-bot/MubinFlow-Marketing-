// With payments on, a production host starts only when Stripe can take
// the money; what is missing is said by name, never by value.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NO_PAY_KEYS } from "../../../apps/web/src/server/pay-start";
import { hostPayOpenRefusal, hostPayRefusal } from "../src/pay-start-check";
import { config, ENV, freshDb, FULL, host } from "./kit";

const PROD = { NODE_ENV: "production", MARKETING_PAYMENTS: "1" };
const stripe = { secrets: { ...FULL.secrets, "stripe-hook": "HOOK" },
  vendors: { stripe: { on: true, keySecret: "stripe-key",
    webhookSecret: "stripe-hook" } } };
const good = { ...ENV, ...PROD, STRIPE_KEY: "sk_live_stand_in" };
const without = (name: string) => ({ ...good, [name]: "" });
const values = [ENV.STRIPE_KEY, good.STRIPE_KEY, ENV.HOOK];

function said(r: string | null, ...names: string[]) {
  expect(r).toContain(NO_PAY_KEYS);
  for (const n of names) expect(r).toContain(n);
  for (const v of values) expect(r).not.toContain(v);
}

describe("a production start with payments on", () => {
  it("is refused with Stripe off", () => {
    said(hostPayRefusal(config({ vendors: { stripe: { on: false,
      keySecret: "stripe-key" } } }), good), "vendors.stripe.on");
  });
  it("is refused with sign-up scripted and no Stripe", () => {
    said(hostPayRefusal(config({ vendors: {} }),
      { ...good, MARKETING_SIGNUP: "scripted" }), "vendors.stripe.on");
  });
  it("names each variable that is not set", () => {
    said(hostPayRefusal(config(stripe), without("STRIPE_KEY")),
      "STRIPE_KEY");
    said(hostPayRefusal(config(stripe), without("HOOK")), "HOOK");
  });
  it("names a secret the configuration does not give", () => {
    said(hostPayRefusal(config({ vendors: { stripe: { on: true,
      keySecret: "stripe-key" } } }), good),
    "vendors.stripe.webhookSecret");
  });
  it("is refused when the secrets do not open", async () => {
    const h = await host(await freshDb(), {}, stripe);
    h.ports.secrets.open = async () => ({ ok: false, code: "not-found",
      message: "no" }) as never;
    said(await hostPayOpenRefusal(h, good), "STRIPE_KEY", "HOOK");
  });
  it("starts when Stripe is set up, sign-up scripted or not", async () => {
    const h = await host(await freshDb(), {}, stripe);
    for (const env of [good, { ...good, MARKETING_SIGNUP: "scripted" }]) {
      expect(hostPayRefusal(config(stripe), env)).toBeNull();
      expect(await hostPayOpenRefusal(h, env)).toBeNull();
    }
  });
  it("is refused with a test key, except on staging", () => {
    for (const key of ["sk_test_0001", "rk_test_0001"]) {
      const r = hostPayRefusal(config(stripe),
        { ...good, STRIPE_KEY: key });
      expect(r).toContain("STRIPE_KEY");
      expect(r).toContain("vendors.stripe.keySecret");
      expect(r).not.toContain(key);
    }
    const test = { ...good, STRIPE_KEY: ENV.STRIPE_KEY };
    expect(hostPayRefusal(config({ ...stripe, name: "staging" }), test))
      .toBeNull();
    expect(hostPayRefusal(config(stripe),
      { ...test, MARKETING_PAYMENTS: "0" })).toBeNull();
    expect(hostPayRefusal(config(stripe),
      { ...test, NODE_ENV: "test" })).toBeNull();
  });
  it("asks nothing with payments off, or outside production", () => {
    const c = config({ vendors: {} });
    expect(hostPayRefusal(c, { NODE_ENV: "production" })).toBeNull();
    expect(hostPayRefusal(c, { ...PROD, MARKETING_PAYMENTS: "0" }))
      .toBeNull();
    expect(hostPayRefusal(c, { NODE_ENV: "development" })).toBeNull();
  });
});

describe("the host command", () => {
  it("exits before it takes anything, and says why", () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "ps-")),
      "host.json");
    writeFileSync(file, JSON.stringify({}));
    const r = spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts",
      "worker", file], { encoding: "utf8", timeout: 60_000,
      env: { PATH: process.env["PATH"]!, ...PROD,
        DATABASE_URL: "postgres://nobody@127.0.0.1:1/none",
        MF_JOBS_ROOT: tmpdir(),
        MARKETING_SECRETS_KEY: "ab".repeat(32) } });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain(NO_PAY_KEYS);
  }, 90_000);
});
