// LEDGER 5dp: a ruling stopped for want of an order in the web process
// leaves a row for the team, never only a log line.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import "@payroll/marketing-host-prod/order-words";
import { openFileKit } from "../src/server/host-file";
import type { HostKit } from "../src/server/kit";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { prodKit } from "./prod-kit";

const lose = (job: string) => asRuling(async () =>
  chatFirst(async () => ruledTask("q", { job })));
const rows = async (k: HostKit, client: string) => {
  const got = await k.ports.store.list(client, "alarm");
  return got.ok ? got.records.map((r) =>
    (r.record as { subject: string }).subject) : [];
};
const KITS: Record<string, () => Promise<HostKit>> = {
  production: async () => (await prodKit()).kit,
  file: async () => {
    const k = await openFileKit(mkdtempSync(path.join(tmpdir(), "lost-")));
    if ("error" in k) throw new Error(k.error);
    return k;
  },
};
const lost = (job: string) =>
  `ruling with no order: a seat at no step, job ${job}`;

afterEach(() => { vi.unstubAllEnvs(); });

describe.each(Object.keys(KITS))("the web app's %s host", (name) => {
  it.each([["set", "op-team", "op-team"],
    ["unset", undefined, "operator-own"]] as const)(
    "files one row with the operator %s", async (_n, env, client) => {
      vi.stubEnv("MARKETING_OPERATOR_CLIENT", env);
      const k = await KITS[name]!();
      await expect(lose("C-0001-J001")).rejects.toThrow(/no order in hand/);
      await vi.waitFor(async () => expect(await rows(k, client))
        .toEqual([lost("C-0001-J001")]));
      await k.close?.();
    }, 60_000);
});
