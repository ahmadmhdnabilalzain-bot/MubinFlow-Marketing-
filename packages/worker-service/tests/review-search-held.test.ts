import { describe, expect, it, vi } from "vitest";

const arabic = vi.hoisted(() => ({ passed: false }));
vi.mock("@payroll/contract", async (actual) => ({
  ...await actual<typeof import("@payroll/contract")>(),
  marketingClientArabicShown: () => true,
  marketingClientLineHeld: () => !arabic.passed,
}));

import {
  clientStep, newOrder, tick, type SearchPorts,
} from "../src/search-order";
import { searchJobs, startSearchOrder, recordClientStep }
  from "../src/search-jobs";
import { gateApprover, searchRules } from "../src/search-adapters";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { SERVICE_DEFAULTS } from "../src/settings";
import { JOBS } from "../src/jobs-table";
import type { JobPorts } from "../src/types";
import { sending } from "./sender-kit";
import { readFileSync } from "node:fs";

const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));
const audit: SearchPorts["audit"] = async (s) => s === "audit-onpage"
  ? [{ id: "title-missing", level: "high", owner: "seo-specialist",
    count: 1, evidence: [{ url: "https://client.example/" }] }] : [];
const at = "2026-12-20T08:00:00Z";

describe("an English and Arabic search order, Arabic not passed", () => {
  it("is held, the team and the client are told, then it delivers",
    async () => {
      arabic.passed = false;
      const records = sending(memoryRecords());
      const mails: { subject: string; text: string }[] = [];
      const ports = { rules, audit, approve: gateApprover(),
        store: async () => undefined };
      const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
        ports: { searchOrders: ports, tellOperations: async (m: {
          subject: string; text: string }) => { mails.push(m); } } as
          unknown as JobPorts,
        host: { run: {}, ports: { notify: { put: async () =>
          ({ ok: true }) }, store: { get: async () =>
          ({ ok: false }) } } } } as never;
      const row = JOBS.find((j) => j.id === "search-order")!;
      await startSearchOrder(records, "c1", "S1", "https://x.example/",
        false, undefined, ["en", "ar"]);
      for (const [s, p] of [["brief"], ["readback", "yes"],
        ["payment", "evt"]] as const) {
        await recordClientStep(records, "c1", "S1", s, p);
      }
      await searchJobs(e, row, "c1", at);
      await searchJobs(e, row, "c1", "2026-12-21T08:00:00Z");
      const held = await records.get<{ held?: string; done: string[] }>(
        "search-order", "c1/S1");
      expect(held?.held).toContain("Arabic");
      expect(held?.done).not.toContain("change-set");
      expect(mails).toHaveLength(1);
      expect(mails[0]!.text).toContain("Arabic has not passed");
      const told = (await queuedMessages(records, "c1"))
        .filter((m) => m.en.includes("being checked"));
      expect(told).toHaveLength(1);
      // no Arabic that has not passed goes out: English until it does
      expect(told[0]!.ar).toBe(told[0]!.en);

      arabic.passed = true;
      await searchJobs(e, row, "c1", "2026-12-22T08:00:00Z");
      const after = await records.get<{ held?: string; done: string[] }>(
        "search-order", "c1/S1");
      expect(after?.held).toBeUndefined();
      expect(after?.done).toEqual(expect.arrayContaining(
        ["change-set", "approval", "preview"]));
    });
  it("keeps a held rewrite and does not pay for it twice", async () => {
    arabic.passed = false;
    let rewrites = 0;
    const ports: SearchPorts = { audit, approve: gateApprover(),
      store: async () => undefined,
      revise: async (set) => { rewrites += 1;
        return { ...set, arabicRewritten: true }; } };
    const o = newOrder("S1", "c1", "https://x.example/", false,
      undefined, ["en"]);
    for (const [s, p] of [["brief"], ["readback", "yes"],
      ["payment", "evt"]] as const) clientStep(o, s, p);
    await tick(o, ports, at, rules);
    // the client asks for a change to a set they now want in Arabic too
    o.languages = ["en", "ar"];
    o.set = { ...o.set!, languages: ["en", "ar"] };
    o.done = o.done.filter((x) => !["change-set", "approval", "preview"]
      .includes(x));
    o.request = "say where we are";
    await tick(o, ports, at, rules);
    await tick(o, ports, at, rules);
    expect(o.held).toContain("Arabic");
    expect(o.set.arabicRewritten).toBe(true);
    expect(rewrites).toBe(1);
  });
});
