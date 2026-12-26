// Before payment there is no order file: the first chat's read-back
// writer opens the sector guide from the intake it has, and a call with
// no intake at all is still refused (4xx bar door).
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { fakeSeat } from "../../../tools/lib/door-ab-fake.mjs";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
// @ts-expect-error plain module of the tools
import { barFor } from "../../../tools/lib/sector-bar.mjs";
import { hostReadBack } from "../src/read-back-wiring";

// the review hold lifted for this file only; the real one stays
vi.mock("../../../tools/lib/gen-loop-config.mjs", async (real) => {
  const lib = await real<Record<string, any>>();
  return { ...lib, loopConfig: (root?: string) =>
    ({ ...lib.loopConfig(root), reviewHold: { held: false, lifts: [] } }) };
});

// the five-step loop is not under test: one draft call, through the real
// metering, door and model command
vi.mock("../../../tools/lib/gen-loop-ports.mjs", () => ({ generateWith:
  async (job: { task: string }, ask: (q: object) => Promise<any>) => ({
    held: false, content: (await ask({ step: "draft",
      model: "claude-sonnet-5-6", system: "", task: job.task,
      work: "onboarding-pack" })).text }) }));

const root = mkdtempSync(path.join(tmpdir(), "read-back-sector-"));
const SECTOR = { sector: "auto", sectorWords: "car workshop" };
const PAGE = JSON.stringify({ en: "You asked for a site.", ar: "طلبت موقعا." });
const BAR = ["<bar>", ...barFor(SECTOR).points.map((p: { id: string }) =>
  `${p.id}: yes - seen on the page`), "</bar>"].join("\n");
const asked: string[] = [];
// the writer gives the page and answers the sector's points; the account
// manager (handed the page) takes it, and owes no line per point
useSpawn(fakeSeat((m: string) => { asked.push(m);
  return m.includes("طلبت موقعا") ? "OK" : `${PAGE}\n${BAR}`; }));
afterAll(() => { useSpawn(null);
  rmSync(root, { recursive: true, force: true }); });

const page = async (facts: Record<string, unknown>) => {
  const make = await hostReadBack({ MF_JOBS_ROOT: root });
  return make.page({ client: "made-up", order: "o1", corrections: [],
    facts, talks: [], keep: async () => undefined } as never);
};

describe("the first chat's read-back writer", () => {
  it("writes from the intake before there is an order file", async () => {
    const got = await page({ order: { service: "website" },
      answers: { offer: "car repair" }, ...SECTOR });
    expect(got).toMatchObject({ en: "You asked for a site." });
  }, 60_000);

  it("is refused with no intake at all", async () => {
    const before = asked.length;
    await expect(page({ order: { service: "website" } }))
      .rejects.toThrow(/carries no order file/);
    expect(asked.length).toBe(before);
  }, 60_000);

  it("is refused for an order that names no service", async () => {
    const before = asked.length;
    await expect(page({ order: {}, answers: {}, ...SECTOR }))
      .rejects.toThrow(/names no service/);
    expect(asked.length).toBe(before);
  }, 60_000);
});
