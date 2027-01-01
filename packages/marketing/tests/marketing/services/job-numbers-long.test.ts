// Jobs are ordered by their number: J1000 comes after J999.
import { describe, expect, it } from "vitest";
import { marketingStepOrder }
  from "../../../src/marketing/services/job-of";

const P = "2026-12-01-31d";
const view = (more: object) => ({ client: "demo", period: P, docs: [],
  jobs: [], tasks: [], ...more }) as never;
const step = { kind: "start", artifact: "content-calendar", version: 1,
  period: P } as never;

describe("job numbers past a thousand", () => {
  it("takes the latest job a step was built from by number", () => {
    const doc = (jobNumber: string, version: number) => ({ jobNumber,
      period: P, envelope: { artifact: "client-brief", version } });
    expect(marketingStepOrder(view({ docs: [
      doc("C-10000-J999", 1), doc("C-10000-J1000", 2)] }), step, [
      { artifact: "client-brief", version: 1 },
      { artifact: "client-brief", version: 2 }] as never))
      .toEqual({ jobNumber: "C-10000-J1000" });
  });

  it("takes the first of two jobs paid at once by number", () => {
    expect(marketingStepOrder(view({ jobs: [
      { jobNumber: "C-10000-J1000" }, { jobNumber: "C-10000-J999" }] }),
    step, [])).toEqual({ jobNumber: "C-10000-J999" });
  });
});
