import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import {
  jobScenario,
} from "../../marketing/tests/marketing/contracts/jobs";
import { pgClientFolder, pgJobFolder } from "../src";
import { freshHost } from "./kit";

describe("folders on the database host", () => {
  it("gives the tree the memory Store gives, from its tables",
    async () => {
      const want = await jobScenario(marketingMemoryStore());
      const { host } = await freshHost();
      const got = await jobScenario(host.ports.store);
      expect(got.files).toEqual(want.files);
      const whole = await pgClientFolder(host.ports.store, got.client);
      const job = await pgJobFolder(host.ports.store, got.client, got.job);
      expect(whole).toEqual(want.files);
      expect(job.length).toBeGreaterThan(0);
      expect(job.every((f) => whole.some((w) => w.path === f.path)))
        .toBe(true);
    });
});
