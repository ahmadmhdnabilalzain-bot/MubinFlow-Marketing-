// The first seat of a website order and of a logo order, reached from
// the host's own runner round: the flows' real makers, the real door,
// the server's own environment; only the claude program is stood in.
import {
  chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  afterAll, beforeAll, describe, expect, it, vi,
} from "vitest";
import { logoWiring } from "../src/logo-wiring";
import type { RunnerWiring } from "../src";
import { filesIn } from "../src/runner-orders";
import { websiteMakers } from "../src/website-makers";
import { conceptFingerprint } from "../../../tools/lib/step-loop.mjs";
import { hashOf, headlineLines }
  from "../../../tools/lib/arabic-headlines.mjs";
import { CLIENT } from "./kit";
import { world } from "./order-world";
import { standInClaude } from "./seat-stand-in";

// the owner's holds (4ts, 4tr) are in force; opened for this walk only,
// as logo-held.ts reads them
vi.mock("../../../tools/lib/judging-hold.mjs", async (original) => ({
  ...await original<object>(), judgingOpenHere: () => true }));
vi.mock("../../../tools/lib/pre-make.mjs", async (original) => {
  const real = await original<{ config: () => object }>();
  return { ...real, config: () => ({ ...real.config(),
    visualMaking: { paused: false } }) };
});

const box = mkdtempSync(path.join(tmpdir(), "seat-flows-"));
const called = path.join(box, "called.log");
const jobs = path.join(box, "jobs");
const kept = { ...process.env };

beforeAll(() => {
  mkdirSync(path.join(box, "bin"));
  writeFileSync(path.join(box, "bin", "claude"), standInClaude(called));
  chmodSync(path.join(box, "bin", "claude"), 0o755);
  const prices = path.join(box, "prices.json");
  writeFileSync(prices, JSON.stringify({ website: "2500.00",
    "logo-identity": "600.00" }));
  process.env["MARKETING_PRICES_FILE"] = prices;
  for (const k of ["MF_USAGE_SERVICE", "MF_ORDER_FILE", "MF_USAGE_ORDER",
    "MF_USAGE_JOB"]) delete process.env[k];
  Object.assign(process.env, { MF_JOBS_ROOT: jobs,
    MARKETING_PRICES_FILE: prices,
    PATH: `${path.join(box, "bin")}${path.delimiter}${process.env.PATH}` });
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

const asked = () => existsSync(called)
  ? readFileSync(called, "utf8").trim().split("\n").length : 0;

function approvedPick(dir: string) {
  const concept = { id: "idea-1", headline: "Fresh daily | طازج كل يوم" };
  const file = path.join(dir, "concept.json");
  writeFileSync(file,
    JSON.stringify({ body: { landingConcepts: [concept] } }));
  const picture = path.join(dir, "idea-1.png");
  writeFileSync(picture, "the picture picked");
  const preview = path.join(dir, "preview.json");
  writeFileSync(preview, JSON.stringify({ body: {
    fingerprint: conceptFingerprint([concept]), previews: [
      { concept: concept.id, image: picture, outcome: "passed" }] } }));
  return { preview: { artifact: "concept-preview", files: [preview] },
    records: { artifact: "website-concept", files: [file] },
    arabicHeadlines: { concept: concept.id, approved: true,
      hash: hashOf(headlineLines(concept)),
      models: ["claude-opus-5-5", "claude-sonnet-5-5"] } };
}

/** Every metered line the gateway wrote under the jobs root. */
const metered = (dir: string): string => !existsSync(dir) ? ""
  : readdirSync(dir, { withFileTypes: true }).map((e) =>
    e.isDirectory() ? metered(path.join(dir, e.name))
      : e.name.startsWith("usage")
        ? readFileSync(path.join(dir, e.name), "utf8") : "").join("");

describe("the order flows reach their first seat", () => {
  it("website", async () => {
    const w = await world("website", async (dir, tools, h) => {
      process.env["MARKETING_ORDERS_DIR"] = dir;
      const made = await websiteMakers(process.env,
        { clientFiles: h.ports.files });
      return { env: process.env, order: { files: filesIn(dir), tools,
        makers: made!.makers, flow: { main: async () => undefined } } };
    });
    const file = path.join(w.dir, CLIENT, "order.json");
    mkdirSync(path.dirname(file), { recursive: true });
    const ok = approvedPick(path.dirname(file));
    writeFileSync(file, JSON.stringify({ client: CLIENT, sector: "food-drink",
      arabicHeadlines: ok.arabicHeadlines, job: "client",
      jobNumber: "C-0012-J001",
      orderId: w.order, pictures: 5, shortlist: ["idea-1", "idea-2",
        "idea-3", "idea-4", "idea-5"], brand: { kind: "existing" },
      orderVersion: 1, motion: { motion: "live-3d" },
      picks: [{ pick: "idea-1" }], signed: ["website-concept",
        "website-concept-pictures", "website-visuals", "website-design",
        "website-motion"], records: [{ artifact: "council-record" },
        ok.records, ok.preview,
        { artifact: "website-concept-pictures" }] }));
    const before = asked();
    expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
    await w.round();
    expect(asked()).toBeGreaterThan(before);
    expect(metered(jobs)).toContain('"website-interaction-intent"');
    await w.h.close();
  }, 200_000);
  it("logo", async () => {
    const floor = Object.fromEntries(Object.entries({
      contact: "Salma, owner", names: "Zaytoon / زيتون", language: "both",
      publicAddress: "Al Quoz 3, Dubai", publicPhone: "+971 4 555 0182",
      publicEmail: "hello@zaytoon-cafe-dubai.com", about: "Coffee.",
      services: "Coffee", feel: "warm", offer: "Coffee", goal: "warm",
      whyUs: "beans" }).map(([k, value]) => [k,
      { value, at: "2026-12-07T09:00:00Z" }]));
    // as the runner wires it (runner-wiring.ts)
    const w = await world("logo-identity", async (_d, _t, h) => {
      const wiring: RunnerWiring = { env: process.env };
      const logo = logoWiring(h, () => wiring, "runner");
      return Object.assign(wiring, { logo: logo.machine, jobs: logo.jobs });
    }, {}, async ({ h }) => {
      const at = h.time.iso();
      const made = await h.ports.store.create(CLIENT, "intake-chat", {
        client: CLIENT, service: "logo-identity", status: "handed-over",
        scenario: null,
        order: "o1", brief: {}, turns: [], floor, sector: "hospitality",
        confirmedAt: at, uploads: [], briefVersion: 1,
        study: null, ready: true, startedAt: at } as never);
      expect(made.ok ? "" : made.message).toBe("");
    });
    const before = asked();
    expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
    for (let i = 0; i < 3; i++) await w.round();
    expect(asked()).toBeGreaterThan(before);
    expect(metered(jobs)).toContain('"logo-');
    await w.h.close();
  }, 200_000);
});
