// LIVE RUN of the search order (LEDGER 4kg, 5di, W-F5): the real
// sign-up, chat hand-over, signed payment (Stripe's session answer is
// the one stand-in), the real site audit and AI-readiness reading of a
// public site, and the real model door for the approving seat: one
// metered call, under a cap in USD. Off unless MF_LIVE_SEARCH=1.
//   MF_LIVE_SEARCH=1 MF_LIVE_SITE=https://example.com/ \
//   npx vitest run -c vitest.journeys.config.ts \
//     tests/journeys/seo-geo-live.test.ts
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  askOf, machinesOf, orderStarter, searchRules, searchWiring,
} from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { marketingChatKey } from "../../packages/contract/src";
import { chatAct, noChatReviewer }
  from "../../apps/web/src/server/chat-run";
import { startSearchFromChat }
  from "../../apps/web/src/server/search-start";
import { Trail } from "./kit";
import { fillSearchForm, payAndStart, signUp, world } from "./world";

const live = process.env["MF_LIVE_SEARCH"] === "1";
const say = (s: string) => console.log(`[live] ${s}`);

describe.skipIf(!live)("search order, live (skipped unless "
  + "MF_LIVE_SEARCH=1: it calls the real doors)", () => {
  it("runs from sign-up to the pack with the real doors", async () => {
    const site = process.env["MF_LIVE_SITE"] ?? "https://example.com/";
    const jobs = mkdtempSync(path.join(tmpdir(), "mf-jobs-"));
    const env = { MF_JOBS_ROOT: jobs, MARKETING_SEARCH_CAP_USD: "1",
      MARKETING_SEARCH_JOB: "INT-search-live" };
    Object.assign(process.env, env);
    const ask = await askOf(process.env);
    if (!ask) throw new Error("the model door is not available here");
    const t = new Trail("seo-geo-live", "en", "SEO-AR");
    const w = await world();
    const up = await signUp(w, "search-optimisation");
    if (!up.order) throw new Error(up.refused?.message ?? "no order");
    const { client, order } = up as Required<typeof up>;
    t.did("sign-up");
    const ports = w.h.ports as never;
    await chatAct(ports, { agent: async () => ({ say: "Thank you." }),
      reviewer: noChatReviewer }, { kind: "start", client, order: order.id,
      service: "search-optimisation" });
    const got = await w.h.ports.store.get(client, "intake-chat",
      marketingChatKey(client, "search-optimisation"));
    if (!got.ok) throw new Error("no chat");
    const at = w.h.time.iso();
    await w.h.ports.store.replace(client, "intake-chat", { ...got.record,
      status: "handed-over", floor: { ...got.record.floor,
        site: { value: site, at },
        language: { value: "English and Arabic", at } } }, got.version);
    const records = pgRecords(w.db, w.h.time.iso);
    say(`chat handed over: ${JSON.stringify(await startSearchFromChat(
      ports, records, client))}`);
    const out = mkdtempSync(path.join(tmpdir(), "seo-live-"));
    const wiring = { env: {}, search: searchWiring({ ask, out,
      rules: searchRules(), maxPages: 6, gapMs: 1000 }) };
    w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
      "live")));
    await fillSearchForm(w, up.client, up.order!.id, site);
    const unit = await payAndStart(w, t, up as Required<typeof up>);
    say(`signed payment verified; start unit: ${unit.slice(0, 200)}`);
    const rec = await records.get<{ done: string[]; paid: boolean;
      returns: number; stuck?: string; log: string[];
      set?: { items: unknown[]; approval?: { seat: string; verdict: string;
        notes: string[] } } }>("search-order", `${client}/${order.id}`);
    say(`steps done: ${rec?.done.join(" > ")}`);
    say(`changes in the set: ${rec?.set?.items.length}`);
    say(`approval by the seat: ${JSON.stringify(rec?.set?.approval)}`);
    say(`returns ${rec?.returns}; stuck: ${rec?.stuck ?? "no"}; log: `
      + `${rec?.log.join(" | ") || "(clean)"}`);
    const usage = readFileSync(path.join(jobs, "internal",
      "INT-search-live", "usage.jsonl"), "utf8").trim().split("\n")
      .map((l) => JSON.parse(l));
    // a line held before its call has no cost yet ("unknown")
    const cost = usage.reduce((n, l) => n + (typeof l.costUsd
      === "number" ? l.costUsd : 0), 0);
    say(`model calls: ${usage.length}; spent USD ${cost.toFixed(4)} `
      + "(cap 1.00)");
    for (const l of usage) say(`  call: ${JSON.stringify({ role: l.role,
      model: l.model, outcome: l.outcome, costUsd: l.costUsd })}`);
    expect(rec?.paid).toBe(true);
    expect(rec?.done).toEqual(expect.arrayContaining(["payment",
      "audit-technical", "audit-onpage", "audit-local", "audit-geo",
      "change-set", "approval"]));
    expect(usage.length).toBeGreaterThan(0);
    expect(cost).toBeLessThanOrEqual(1);
  }, 600_000);
});
