// Puts one invented client into a host from the contract's own
// fixtures: profile, switch, budgets, a linked connection with a
// sealed demo token, capabilities, the cost table and mix.
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { MarketingCollection } from "../ports";
import { marketingDemoCapabilities } from "./capabilities-demo";
import {
  MARKETING_DEMO_PLATFORMS,
} from "./connector";
import type { MarketingMemoryHost } from "./host";
import { repoRoot } from "./repo-root";

const dir = () => join(repoRoot(), "packages", "contract", "tests",
  "fixtures", "marketing-product");

function joinLines(parts: string[]): string {
  let out = "", blank = false;
  for (const p of parts) {
    if (p === "") blank = true;
    else {
      out += out === "" ? p : blank ? `\n\n${p}` : ` ${p}`;
      blank = false;
    }
  }
  return out;
}

function expand(v: unknown): unknown {
  if (typeof v === "string") {
    const m = /^\$sha:([0-9a-f])$/.exec(v);
    return m ? (m[1] as string).repeat(64) : v;
  }
  if (Array.isArray(v)) return v.map(expand);
  if (v && typeof v === "object") {
    const lines = (v as Record<string, unknown>)["$lines"];
    if (Array.isArray(lines)) return joinLines(lines as string[]);
    return Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, expand(x)]));
  }
  return v;
}

/** Reads one of the contract's product fixtures. */
export function marketingFixture(name: string): Record<string, unknown> {
  const raw = readFileSync(join(dir(), `${name}.json`), "utf8");
  return expand(JSON.parse(raw)) as Record<string, unknown>;
}

const FIXTURES: [MarketingCollection, string][] = [
  ["profile", "client-profile"], ["switch", "switch"],
  ["period-budget", "period-budget"], ["cost-table", "cost-table"],
  ["default-mix", "default-mix"], ["settings", "client-settings"],
  ["content-choice", "content-choice"], ["scope", "scope"],
];

/** What seeding made, so a test can find it. */
export type MarketingSeeded = {
  client: string; period: string; platforms: string[];
};

/** Seeds one invented client; its demo token is generated here. */
export async function marketingSeedClient(
  host: MarketingMemoryHost,
  options: { client?: string; totalEnforced?: boolean } = {},
): Promise<MarketingSeeded> {
  const client = options.client ?? "demo-bakery";
  const { store, connector } = host.ports;
  const fail = (what: string, m: string) => {
    throw new Error(`seed: ${what}: ${m}`);
  };
  for (const [collection, name] of FIXTURES) {
    const rec = { ...marketingFixture(name), client };
    const r = await store.create(client, collection,
      collection === "cost-table" || collection === "default-mix"
        ? marketingFixture(name) : rec);
    if (!r.ok) fail(name, r.message);
  }
  for (const c of marketingDemoCapabilities(options)) {
    const r = await store.create(client, "capability", c);
    if (!r.ok) fail("capability", r.message);
  }
  const consents = [{ wording: "Automated posting is allowed.",
    givenAt: "2026-12-06T09:00:00.000Z" }];
  for (const platform of Object.values(MARKETING_DEMO_PLATFORMS)) {
    const credential = `demo-${randomBytes(16).toString("hex")}`;
    const l = await connector.link(host.capabilities.link, client, {
      platform, wayIn: "operator-app", credential,
      accountLabelData: "demo-account", consents });
    if (!l.ok) fail(platform, l.message);
  }
  const budget = marketingFixture("period-budget") as { period: string };
  return { client, period: budget.period,
    platforms: Object.values(MARKETING_DEMO_PLATFORMS) };
}
