// Every road from the server to a seat reaches the seat: the real door,
// the server's own environment, and only the last program stood in.
import {
  appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync,
  readFileSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { RunContext } from "@payroll/marketing-queue";
import { sdkSee } from "@payroll/marketing-intake-reader";
import {
  doorSession, modelSorter, newStats, runnerIntakeLooker,
  runnerConsentReader, runnerIntakeWatch, sdkAsk,
} from "@payroll/marketing-runner";
import { checkClientMessage, claudeSeatDrafter, claudeWatchAfter }
  from "@payroll/marketing-worker-service";
import { marketingFixture, marketingGateActions }
  from "@payroll/marketing/marketing";
import { marketingTalkOpen, marketingTalkUnheard, marketingTalkWakeAt }
  from "@payroll/engine/marketing";
import { hostServices } from "../src";
import { commentsOf } from "../src/comment-wiring";
import { hostGate } from "../src/gate";
import { hostTeamSeat } from "../src/team-decide-step";
import { gateTalksStep } from "../src/gate-talks-step";
import { askOf, decideOf, readerOf } from "../src/model-ask";
import { hostReadBack } from "../src/read-back-wiring";
import { ENV, freshDb, FULL, hand, host, START } from "./kit";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { ensureJobFolder, inOrderFile } from "../src/job-usage";
import { paidOrder, signBrief as signed } from "./seat-order";
import { SEAT_ROADS } from "./seat-roads-list";
import { SERVER_UNSET, standInClaude } from "./seat-stand-in";

// the last program of the SDK roads; each package holds its own copy
const sdk = vi.hoisted(() => {
  const calls: string[] = [];
  return { calls, module: () => ({
    query: (a: { options: { model: string } }) => (async function* () {
      calls.push(a.options.model);
      yield { type: "result", subtype: "success", total_cost_usd: 0.001,
        result: '{"kinds":["fact"]}', usage: {},
        modelUsage: { [a.options.model]: {} } };
    })() }) };
});
vi.mock("../../runner/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs",
  () => sdk.module());
vi.mock(
  "../../intake-reader/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs",
  () => sdk.module());

const lifted = vi.hoisted(() => ({ now: false }));
vi.mock("../../../tools/lib/gen-loop-config.mjs", async (original) => {
  const real = await original<{ loopConfig: () => object }>();
  return { ...real, loopConfig: (...a: []) => ({ ...real.loopConfig(...a),
    ...(lifted.now ? { reviewHold: { held: false } } : {}) }) };
});

const ROOT = path.resolve(import.meta.dirname, "../../..");
const box = mkdtempSync(path.join(tmpdir(), "seat-roads-"));
const called = path.join(box, "called.log");
const ORDERS = path.join(box, "orders");

const kept = { ...process.env };

beforeAll(() => {
  mkdirSync(path.join(box, "bin"));
  writeFileSync(path.join(box, "bin", "claude"),
    standInClaude(called));
  chmodSync(path.join(box, "bin", "claude"), 0o755);
  for (const c of ["C-0001", "walk-client"]) {
    mkdirSync(path.join(ORDERS, c), { recursive: true });
    writeFileSync(path.join(ORDERS, c, "order.json"),
      JSON.stringify({ sector: "restaurant" }));
  }
  for (const k of SERVER_UNSET) delete process.env[k];
  Object.assign(process.env, { MF_JOBS_ROOT: path.join(box, "jobs"),
    MARKETING_ORDERS_DIR: ORDERS,
    PATH: `${path.join(box, "bin")}${path.delimiter}${process.env.PATH}` });
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

/** No road here takes more from a vendor in the middle of its run. */
const ctx: RunContext = { more: async () => {
  throw new Error("nothing more is taken here");
} };

const signBrief = (order: string) =>
  signed(path.join(box, "jobs"), order);

async function written(o: Parameters<typeof askOf>[1]) {
  const before = asked();
  const ask = await askOf(process.env, o);
  // held today (4ts): no try on the caller's step, and it says so
  await expect(ask!({ role: "copywriter", system: "Write.",
    task: "A line." })).rejects.toMatchObject(
    { held: true, heldDraft: true });
  expect(asked()).toBeGreaterThan(before);
}

const asked = () => existsSync(called)
  ? readFileSync(called, "utf8").length : 0;
const store = (orders: object[]) => ({ list: async () =>
  ({ ok: true, records: orders.map((record) => ({ record })) }) }) as never;
const drafter = (orders: object[]) => claudeSeatDrafter(ROOT,
  path.join(box, "jobs"), store(orders));
const ask = (extra: object) => ({ seat: "account-manager", round: 1,
  client: "C-0001", matter: "delivery", topic: "other",
  lang: "en" as const, email: "a@b.ae", message: "Where is it?",
  ...extra });
const paid = (id: string, service: string) =>
  ({ id, service, state: "paid" });

let ran = 0;
const session = doorSession({ run: async (r: any) => {
  ran += 1;
  const has = (n: string) => r.tools?.some((t: any) => t.name === n);
  if (has("seen")) {
    await r.dispatch("seen", { shows: "a dish", own: true, sharp: true,
      privateData: false, face: false, child: false });
  }
  if (has("reading")) {
    await r.dispatch("reading", { ok: true, lost: false, reason: "",
      words: "fine" });
  }
  return { reason: "finished", turns: 1, costMicros: 1, usage: {} };
} } as never, { estimateUsd: 0.1 });
const cfg = () => ({ root: ROOT, session, limits: { maxTurns: 4,
  maxSeconds: 60, maxCostMicros: 150_000 } });

const POST = "6c0b5c58-0a1d-4c1e-8f3a-222222222222";
const ACT = "7d0b5c58-0a1d-4c1e-8f3a-333333333333";

const WATCHED = { client: "walk-client", service: "website", turns: [],
  reply: "Hello.", brief: {}, deliverables: [], figures: [], ready: false,
  again: false, sold: [], ruled: "Say no price is set." };

/** Each walked road, by its id in the list. */
const WALKS: Record<string, () => Promise<void>> = {
  "support, no order, none bought": async () => {
    const before = asked();
    const r = await drafter([])(ask({}));
    expect(r).toMatchObject({ ok: true });
    expect(asked()).toBeGreaterThan(before);
  },
  "support, no order, website bought": async () => {
    const r = await drafter([paid("o1", "website")])(ask({}));
    expect(r).toMatchObject({ ok: true });
  },
  "support, on a website order": async () => {
    const r = await drafter([paid("o1", "website")])(
      ask({ seat: "web-developer", order: "o1" }));
    expect(r).toMatchObject({ ok: true });
  },
  "support, on a social order": async () => {
    const r = await drafter([paid("o2", "organic-social")])(
      ask({ order: "o2" }));
    expect(r).toMatchObject({ ok: true });
  },
  "intake picture looker": async () => {
    const before = ran;
    await runnerIntakeLooker(cfg(), newStats())({ client: "C-0001",
      service: "website", name: "a.png", extension: "png",
      bytes: new Uint8Array([1]), needs: [{ what: "a photo" }] } as never);
    expect(ran).toBeGreaterThan(before);
  },
  "intake chat watch": async () => {
    const before = ran;
    await runnerIntakeWatch(cfg(), newStats())({ client: "C-0001",
      service: "website", turns: [], reply: "hello", brief: {},
      deliverables: [], figures: [], lang: "en" } as never);
    expect(ran).toBeGreaterThan(before);
  },
  "intake sorter": async () => {
    const before = sdk.calls.length;
    const r = await modelSorter(sdkAsk()).sort("C-0001",
      { statements: ["We sell bread"], textHash: "h" } as never);
    expect(r).toMatchObject({ ok: true });
    expect(sdk.calls.length).toBeGreaterThan(before);
  },
  "ads reader panel": async () => {
    const before = asked();
    const read = await readerOf(process.env, { job: "INT-ads-readers",
      channel: "reader-panel", service: "paid-social" });
    await read!({ role: "account-manager", system: "Read.", task: "a" });
    expect(asked()).toBeGreaterThan(before);
  },
  "ads click cap": async () => {
    const before = asked();
    const decide = await decideOf(process.env, { job: "INT-ads-bids",
      service: "paid-social", decision: "click-cap" });
    await decide!({ role: "ppc-specialist", system: "Decide.", task: "a" });
    expect(asked()).toBeGreaterThan(before);
  },
  "release gate readers": async () => {
    const h = await host(await freshDb(), { session: session as never });
    await h.ports.store.create("walk-client", "post", { id: POST,
      client: "walk-client", platform: "x", kind: "text", media: [],
      builtFrom: [{ artifact: "client-brief", version: 1 }],
      words: "مرحباً بكم", dueAt: START, state: "ready",
      platformFields: {} } as never);
    await h.ports.store.create("walk-client", "action", {
      ...marketingFixture("action"), id: ACT, client: "walk-client",
      carriesArabic: true, platform: "x",
      payload: { type: "post", ref: POST, hash: "a".repeat(64) } } as never);
    const before = ran;
    await marketingGateActions(h.ports.store, "walk-client", [ACT],
      hostGate({ session, model: "claude-sonnet-5-6",
        store: h.ports.store }), START);
    expect(ran).toBeGreaterThan(before);
    await h.close();
  },
  "release gate talk, taken up": async () => {
    const before = ran;
    const clock = hand();
    const h = await host(await freshDb(), { session: session as never,
      now: clock });
    let t = marketingTalkOpen({ id: "talk-quiet", client: "walk-client",
      n: 1, channel: "reader-panel", opener: "arabic-editor",
      to: "copywriter", askerTask: "a1", consultTask: "c1",
      question: "Stiff?" }, START);
    while (!marketingTalkWakeAt(t)) {
      t = marketingTalkUnheard(t, "copywriter", START);
    }
    await h.ports.store.create("walk-client", "consult", t);
    clock.add(31 * 60_000);
    await gateTalksStep(h).run().catch(() => undefined);
    await h.close();
    expect(ran).toBeGreaterThan(before);
  },
  "watch-after watcher": async () => {
    const before = asked();
    await claudeWatchAfter(ROOT, path.join(box, "jobs"))
      .watch(WATCHED as never).catch(() => undefined);
    expect(asked()).toBeGreaterThan(before);
  },
  "watch-after rewrite": async () => {
    const before = asked();
    await claudeWatchAfter(ROOT, path.join(box, "jobs")).write({
      input: WATCHED as never, ruled: "Say no price is set.", lang: "en",
      refused: [] }).catch(() => undefined);
    expect(asked()).toBeGreaterThan(before);
  },
  // as built: no session is handed in, the host makes its own. The
  // screen is cleared by hand: with none set up every note is held
  "intake sorter, through the built host": async () => {
    const before = sdk.calls.length;
    const h = await host(await freshDb());
    await h.ports.store.create("walk-client", "intake", {
      client: "walk-client", files: [], socialLinks: [],
      notesData: "We sell bread.", submittedAt: h.time.iso() } as never);
    const who = h.test.identity.signIn({ userId: "u1", name: "Noor",
      role: "client-owner" } as never, "walk-client");
    if (!who.ok) throw new Error(who.message);
    const s = hostServices(h, { screen: async () => true });
    const r = await s.intake.sortNotes(
      { session: who.session, client: "walk-client" });
    expect(r).toMatchObject({ ok: true });
    expect(sdk.calls.length).toBeGreaterThan(before);
    await h.close();
  },
  "mail reader": async () => {
    const before = sdk.calls.length;
    const h = await host(await freshDb(),
      { mailReader: null });
    await checkClientMessage({ client: "walk-client", key: "delivery/m1",
      en: "Your sales this month were AED 500.",
      ar: "إليكم ملخص مبيعاتكم لهذا الشهر." } as never)
      .catch(() => undefined);
    expect(sdk.calls.length).toBeGreaterThan(before);
    await h.close();
  },
  "agent run of a website order": async () => {
    const before = sdk.calls.length;
    const h = await host(await freshDb(), {},
      { jobs: { root: path.join(box, "jobs") } });
    const client = "walk-client", order = "walk-order";
    await paidOrder(h, { client, order, job: "C-0002-J001",
      doc: "client-brief" });
    signBrief(order);
    // the folder the host makes when it opens the order's job
    await ensureJobFolder(h.ports.store, path.join(box, "jobs"), client,
      "C-0002-J001");
    const got = await h.queue.handlers["agent-run"]!.run({ client,
      payload: { task: { client, jobNumber: "C-0002-J001",
        id: "1c0b5c58-0a1d-4c1e-8f3a-444444444444",
        agent: "web-developer", artifact: "website-build", step: "make",
        todo: "Build the home page.", builtFrom: [], version: 1,
        state: "queued", createdAt: h.time.iso(),
        period: "2026-12-08-1d" } },
    } as never, ctx);
    expect(got).toMatchObject({ result: { run: { state: "done" } } });
    expect(sdk.calls.length).toBeGreaterThan(before);
    await h.close();
  },
  "comment reader": async () => {
    const before = asked();
    const h = await host(await freshDb());
    await paidOrder(h, { client: "walk-client", order: "walk-order",
      job: "C-0002-J001", doc: "client-brief" });
    const comments = await commentsOf(h, process.env);
    await comments!.file({ client: "walk-client", id: "m1",
      order: "walk-order", service: "website", piece: "home",
      words: "Please make the opening line shorter.", at: h.time.iso(),
    } as never);
    await comments!.readAll("walk-client");
    expect(asked()).toBeGreaterThan(before);
    await h.close();
  },
  // the writers of the ads and search copy, as the host asks for them;
  // held (4ts) after the draft is asked for, so nothing is final
  "ads creatives writer": () => written({ job: "INT-ads-creatives",
    capEnv: "MARKETING_ADS_CAP_USD", service: "paid-social" }),
  "search copy writer": () => written({ service: "seo-geo" }),
  // the team's seat, as the host makes it once the review hold (4ts)
  // is lifted; the hold itself stays in org/gen-loop.json
  "team decide seat": async () => {
    const before = asked();
    lifted.now = true;
    try {
      const seat = await (await hostTeamSeat(process.env))("walk-client",
        "website");
      await seat!({ seat: "account-manager", system: "Decide.",
        task: "The matter." } as never);
    } finally {
      lifted.now = false;
    }
    expect(asked()).toBeGreaterThan(before);
  },
  "read-back page, before payment": async () => {
    const before = asked();
    lifted.now = true;
    try {
      const rb = await hostReadBack(process.env);
      await rb.page!({ client: "walk-client", facts: {
        order: { service: "website" }, sector: "restaurant" } } as never)
        .catch(() => undefined);
    } finally {
      lifted.now = false;
    }
    expect(asked()).toBeGreaterThan(before);
  },
  // a picture or film asked for inside an agent run: its prompt is
  // written by a seat before the maker is sent anything
  "media maker, the prompt's writer": async () => {
    const h = await host(await freshDb(), { env: { ...ENV,
      FAL_KEY: "fal-test-key-0001" }, http: { media: async () => {
      throw new Error("nothing may be sent");
    } } }, { secrets: { ...FULL.secrets, "fal-key": "FAL_KEY" },
      vendors: { ...FULL.vendors, media: { fal: { on: true,
        keySecret: "fal-key" } } } } as never);
    const client = "walk-client", job = "C-0002-J001";
    await paidOrder(h, { client, order: "walk-order", job });
    signBrief("walk-order");
    await ensureJobFolder(h.ports.store, path.join(box, "jobs"), client,
      job);
    const put = await h.ports.files.put(client, { purpose:
      "request-sheet", extension: "json", bytes: new TextEncoder().encode(
        JSON.stringify({ sheet: 1, kind: "image", prompt:
          "A tray of warm date bread on a counter." })) }) as
      { ref: string };
    const before = asked();
    await withUsage({ job, step: "website-build", role: "web-developer",
      services: ["website"] }, () => inOrderFile(client, () =>
      h.ports.media.generate(client, { requestSheet: put.ref,
        kind: "image", provider: "fal", model: "nano_banana_3",
        step: "generate", piece: "p1", stepId: "s1", component: "c1",
        asked: { width: 1024, height: 1024, format: "png" } } as never)));
    expect(asked()).toBeGreaterThan(before);
    await h.close();
  },
  "consent reader, the worker's": async () => {
    const before = sdk.calls.length;
    await runnerConsentReader({ root: ROOT, session: session as never,
      limits: { maxTurns: 4, maxSeconds: 120, maxCostMicros: 150_000 } })(
      { client: "walk-client", job: "C-0009-J001", words: "Yes, use it.",
        pictures: ["p1"], sentences: [] } as never)
      .catch(() => undefined);
    expect(sdk.calls.length + ran).toBeGreaterThan(before);
  },
  "read-back of a website order": async () => {
    const before = asked();
    lifted.now = true;
    try {
      const rb = await hostReadBack(process.env);
      const seat = rb.orders!.seat("walk-client");
      await seat!({ seat: "account-manager", system: "Restate.",
        task: "The order." } as never).catch(() => undefined);
    } finally {
      lifted.now = false;
    }
    expect(asked()).toBeGreaterThan(before);
  },
  "intake file reader": async () => {
    const before = sdk.calls.length;
    await sdkSee()({ client: "C-0001", system: "Read.", prompt: "Read it.",
      parts: [], signal: new AbortController().signal,
      takes: () => true } as never);
    expect(sdk.calls.length).toBeGreaterThan(before);
  },
};

describe("every road from the server to a seat", () => {
  for (const [name, walk] of Object.entries(WALKS)) {
    it(`reaches the seat: ${name}`, walk, 200_000);
  }

  it("names a walk or a reason for every road", () => {
    for (const [file, r] of Object.entries(SEAT_ROADS)) {
      for (const w of r.walks) expect(Object.keys(WALKS), file).toContain(w);
      expect(r.walks.length > 0 || !!r.notWalked, file).toBe(true);
    }
  });

});
