// LEDGER 5dp: a forced dispute in each of the five services; the prompt
// the manager got holds its own order's brief and every word of the
// client on it, and no word of another order. MF_FILE_RULINGS=1 files it.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, expect, it } from "vitest";
import { adsDoorsOf } from "../src/ads-doors";
import type { ProdHost } from "../src/build";
import { logoWiring } from "../src/logo-wiring";
import { carried } from "../src/order-words";
import { websiteOrders, type OrderDeps } from "../src/runner-orders";
import { casedSeat } from "../../../tools/lib/ruling-case.mjs";
import { settle, talksAt } from "../../../tools/lib/talks.mjs";
import { freshDb, host as kitHost } from "./kit";

const SERVICES = ["website", "organic-social", "logo-identity",
  "search-optimisation", "paid-social"] as const;
const at = (n: number) => `2026-12-20T10:0${n}:00.000Z`;
const filed: string[] = [];

async function world() {
  const h = await kitHost(await freshDb()) as ProdHost;
  const chats = SERVICES.map((service, i) => ({ client: "c1", service,
    order: `o-${service}`, floor: {}, turns: [
      { from: "client", text: `FIRST WORD of ${service}`, at: at(i) },
      { from: "agent", text: "Noted.", at: at(i) },
      { from: "client", text: `LAST WORD of ${service}`, at: at(i + 4) }] }));
  const held: Record<string, object[]> = { "intake-chat": chats,
    job: SERVICES.map((s, i) => ({ client: "c1", order: `o-${s}`,
      kind: s, number: `C-0001-J00${i + 1}` })),
    document: SERVICES.map((s, i) => ({ jobNumber: `C-0001-J00${i + 1}`,
      envelope: { artifact: "client-brief", status: "signed-off",
        version: 1, clientApproval: {} },
      body: { goal: `BRIEF of ${s}` } })) };
  const real = h.ports.store;
  const list = async (c: string, kind: string,
    keep?: (r: never) => boolean) => held[kind]
    ? { ok: true, records: held[kind]!.filter((r) => !keep
      || keep(r as never)).map((record) => ({ record })) }
    : real.list(c, kind as never, keep as never);
  const store = new Proxy(real, { get: (t, k) =>
    k === "list" ? list : Reflect.get(t, k) });
  return { ...h, ports: { ...h.ports, store } } as ProdHost;
}

// a maker and a checker who do not agree: the manager must rule
async function dispute(id: string, got: string[]) {
  // the talk is filed on a file of its own, as a tool's talk is
  const file = path.join(mkdtempSync(path.join(tmpdir(), "talk-")),
    "talks.json");
  const home = talksAt(file) as { talks: object[] };
  const manager = casedSeat({ ask: async (q: string) => {
    got.push(q);
    return JSON.stringify({ stands: false, words: "Make it again." });
  } }, { job: id });
  await settle(home.talks, { id, ...home, channel: "approval-return", client:
    "c1",
    opener: "creative-director", answerer: "copywriter",
    about: "The first line is too long.", rounds: 1,
    work: () => "The draft: Come in today and try our bread.",
    answer: "It stays as written.",
    read: async () => ({ settled: false, words: "It is still too long." }),
    have: async () => JSON.stringify({ confirmed: true,
      words: "I have the ruling." }),
    rule: async (t: { turns: { by: string; text: string }[] }) =>
      manager.ask(["The dispute:", ...t.turns.map((x) =>
        `${x.by}: ${x.text}`), "Does the work stand?"].join("\n")),
  });
}

// each service's call, made through the host's own wiring of it
const RUNS: Record<typeof SERVICES[number], { how: string;
  run: (h: ProdHost, seat: () => Promise<void>) => Promise<unknown> }> = {
  website: { how: "websiteOrders.release, stand-in website port",
    run: (h, seat) => websiteOrders(h, { files: () => ({}), tools: {
      picks: () => ({}), jobNumberOf: () => "C-0001-J001",
      port: () => ({ release: seat }) } } as never as OrderDeps)
      .release!("c1", "o-website", { matter: "m", words: "go",
        by: "team" }) },
  "logo-identity": { how: "logoWiring jobs, stand-in logo makers",
    run: (h, seat) => logoWiring(h, () => ({ env: {} }) as never, "w",
      { maySpend: async () => { await seat(); return { ok: true }; } } as
        never).jobs.logoOrders!.maySpend("c1", "o-logo-identity",
        "brief" as never) },
  "paid-social": { how: "adsDoorsOf, stand-in campaign writer",
    run: async (h, seat) => (await adsDoorsOf(h, { writers: { meta: {
      build: seat } } as never })).ports.writers.meta!.build("c1",
      "o-paid-social", {} as never, [] as never) },
  "organic-social": { how: "the wrapper socialOf uses, stand-in port",
    run: (h, seat) => carried(h, { senior: async (_c: string, _o: string) =>
      seat() }, "organic-social").senior("c1", "o-organic-social") },
  "search-optimisation": { how: "the wrapper wiringOf uses, stand-in port",
    run: (h, seat) => carried(h, { run: async (_c: string, _o: string) =>
      seat() }, "search-optimisation").run("c1", "o-search-optimisation") },
};

it.each(SERVICES)("%s: the manager's prompt is its own order's",
  async (service) => {
    const h = await world();
    const got: string[] = [];
    await RUNS[service].run(h, () => dispute(`${service}/dispute`, got));
    expect(got.length).toBeGreaterThan(0);
    const prompt = got[0]!;
    for (const w of [`BRIEF of ${service}`, `FIRST WORD of ${service}`,
      `LAST WORD of ${service}`]) expect(prompt).toContain(w);
    for (const other of SERVICES.filter((s) => s !== service)) {
      expect(prompt).not.toContain(`of ${other}`);
    }
    filed.push(`== ${service} (${RUNS[service].how})\n\n${prompt}\n`);
  }, 60_000);

afterAll(() => {
  if (process.env["MF_FILE_RULINGS"] !== "1") return;
  const dir = path.resolve(import.meta.dirname,
    "../../../docs/verification/task3-mends");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "rulings.txt"), "A forced dispute in each "
    + "service: maker and checker disagree, the manager rules.\nStand-in "
    + "seats, no model call. Below is the whole prompt the manager got.\n"
    + "Four other orders of the same client are on file; none of their "
    + "words may show.\n\n" + filed.join("\n"));
});
