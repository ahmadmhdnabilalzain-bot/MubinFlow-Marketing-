// What the live rehearsal's processes share: one run folder, one
// configuration of the production host over a real PostgreSQL, and the
// one stand-in at the edge of the payment provider. No live call, no
// spend; every value here is made up.
import fs from "node:fs";
import path from "node:path";
import {
  buildHost, parseConfig, type HostDeps,
} from "../../../packages/host-prod/src";

export const RUN = process.env["PROOF_RUN"] ?? "/var/tmp/cards-proof";
export const DIRS = { orders: path.join(RUN, "orders"),
  jobs: path.join(RUN, "jobs"), brand: path.join(RUN, "brand") };
export const CONFIG_FILE = path.join(RUN, "host.json");
export const LOG = path.join(RUN, "calls.log");

const CONFIG = { database: { isolation: false },
  secrets: { "stripe-key": "STRIPE_KEY", hook: "HOOK" },
  vendors: { stripe: { on: true, keySecret: "stripe-key",
    webhookSecret: "hook" } },
  notifier: { kind: "scripted" } };

/** The environment the app and the worker are given alike. */
export const ENV: Record<string, string> = {
  DATABASE_URL: "postgres://postgres@127.0.0.1:5439/cards",
  MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4),
  STRIPE_KEY: "sk_test_0001", HOOK: "whsec_0001",
  MARKETING_PAYMENTS: "1", MARKETING_SIGNUP: "scripted",
  MARKETING_AUTH: "scripted", MARKETING_BASE_PATH: "",
  MARKETING_HOST: "prod", MARKETING_HOST_CONFIG: CONFIG_FILE,
  MARKETING_ORDERS_DIR: DIRS.orders, MF_JOBS_ROOT: DIRS.jobs,
  MARKETING_BRAND_DIR: DIRS.brand, MF_SPEND_ROOT: path.join(RUN, "spend"),
  MARKETING_PRICES_FILE: path.join(RUN, "prices.json"),
};

/** Stripe's session answer: the one outside call of the walk. */
const stripe = async (r: { method: string; url: string }) =>
  r.method === "POST" && r.url.endsWith("/v1/checkout/sessions")
    ? { status: 200, body: JSON.stringify({ id: "cs_test_1",
      url: "https://checkout.stripe.test/cs_test_1" }) }
    : { status: 404, body: "{}" };

export async function openHost(extra: HostDeps = {} as HostDeps) {
  Object.assign(process.env, ENV);
  const parsed = parseConfig(JSON.parse(fs.readFileSync(CONFIG_FILE,
    "utf8")));
  if (!parsed.ok) throw new Error(parsed.message);
  const built = await buildHost(parsed.config, { env: process.env,
    migrate: true, http: { stripe }, ...extra } as HostDeps);
  if (!built.ok) throw new Error(built.message);
  return built.host;
}

/** The run folder, the configuration, the prices and the made-up logo. */
export function makeRunFolder() {
  fs.rmSync(RUN, { recursive: true, force: true });
  for (const d of Object.values(DIRS)) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(CONFIG));
  const own = JSON.parse(fs.readFileSync(path.join(import.meta.dirname,
    "../../../packages/signup/texts/prices.json"), "utf8"));
  fs.writeFileSync(ENV["MARKETING_PRICES_FILE"]!, JSON.stringify({ ...own,
    website: "2500.00" }));
  fs.writeFileSync(path.join(DIRS.brand, "logo.svg"), '<svg xmlns='
    + '"http://www.w3.org/2000/svg" viewBox="0 0 300 60"><text x="4" '
    + 'y="42" font-family="sans-serif" font-size="36" fill="#C9A227">'
    + 'Demo Software</text></svg>');
}
