// LEDGER 5dp: every place the host starts a service's seats takes the
// order in hand. A port added without it fails here.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { adsDoorsOf } from "../src/ads-doors";
import type { ProdHost } from "../src/build";
import { withJobCap } from "../src/job-usage";
import { logoWiring } from "../src/logo-wiring";
import { CARRIED } from "../src/order-words";
import { socialOf, wiringOf } from "../src/runner-wiring";
import { websiteOrders, type OrderDeps } from "../src/runner-orders";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { freshDb, host } from "./kit";

const tmp = () => mkdtempSync(join(tmpdir(), "wiring-"));
const world = async () => await host(await freshDb()) as ProdHost;

// the functions of `ports` that a call with an order reaches bare
const bare = (ports: object, at = ""): string[] =>
  Object.entries(ports).flatMap(([name, v]) => typeof v === "function"
    ? ((v as { [CARRIED]?: string })[CARRIED] ? [] : [`${at}${name}`])
    : v && Object.getPrototypeOf(v) === Object.prototype
      ? bare(v as object, `${at}${name}.`) : []);

it("every social, search and ads port is wrapped to assert the order"
  + " (wrapped, not each called)", async () => {
  const h = await world();
  const env = { MARKETING_SOCIAL: "on", MARKETING_SOCIAL_DIR: tmp(),
    MARKETING_SEARCH_OUT: tmp(), MF_JOBS_ROOT: tmp() };
  const social = await socialOf(h, env);
  expect(bare(social as object)).toEqual([]);
  expect(Object.keys(social as object).length).toBeGreaterThan(5);
  const { search } = await wiringOf(h, env);
  expect(bare(search!.ports)).toEqual([]);
  expect(bare((await adsDoorsOf(h)).ports)).toEqual([]);
}, 120_000);

// a ruling made inside a call: with no word on file it stops, with a row
const rule = () => asRuling(async () =>
  chatFirst(async () => ruledTask("q")));
const owners = async (h: ProdHost) => {
  const got = await h.ports.store.list("c1", "alarm");
  return got.ok ? got.records.map((r) =>
    (r.record as { owner?: string }).owner) : [];
};

it("a website step, its release included, has the order in hand",
  async () => {
    const h = await world();
    const port = { release: rule, judge: rule, run: rule };
    const d = { files: () => ({}), tools: { picks: () => ({}),
      jobNumberOf: () => "C-0001-J001", port: () => port } } as never;
    const orders = websiteOrders(h, d as OrderDeps);
    await expect(orders.release!("c1", "o1",
      { matter: "m", words: "go", by: "team" }))
      .rejects.toThrow(/no words of the client on order o1/);
    expect(await owners(h)).toContain("account-manager");
  });

// a store that holds one job of one order, and no chat of it
const jobStore = (rows: string[]) => ({
  get: async (_c: string, kind: string) => ({ ok: kind !== "alarm",
    code: "not-found", record: kind === "client-file"
      ? { number: "C-0001" } : { number: "C-0001-J009", kind: "logo",
        order: "o9" } }),
  list: async (_c: string, kind: string) => ({ ok: true, records:
    kind === "job" ? [{ record: { number: "C-0001-J009",
      order: "o9" } }] : [] }),
  create: async (_c: string, _k: string, v: { subject: string }) => {
    rows.push(v.subject);
    return { ok: true, record: v };
  },
}) as never;

it("a runner task has its job's order in hand", async () => {
  const seen: string[] = [];
  const run = withJobCap({ run: async () => {
    await rule().catch((e: unknown) => { seen.push(String(e)); });
    return { ok: false };
  } } as never, jobStore(seen), tmp());
  await run.run("c1", { task: { agent: "copywriter",
    jobNumber: "C-0001-J009" } } as never);
  // the reader went to the job's order: nothing is ruled, a row is asked
  expect(seen).toContain("no words for order o9");
  expect(seen.join(" ")).toContain("no words of the client on order o9");
});

it("the logo jobs' makers have the order in hand", async () => {
  const h = await world();
  const seen: string[] = [];
  const maySpend = async () => {
    await rule().catch((e: unknown) => { seen.push(String(e)); });
    return { ok: true as const };
  };
  const { jobs } = logoWiring(h, () => ({ env: {} }) as never, "w",
    { maySpend } as never);
  await jobs.logoOrders!.maySpend("c1", "o9", "brief" as never);
  expect(seen.join(" ")).toContain("no words of the client on order o9");
});
