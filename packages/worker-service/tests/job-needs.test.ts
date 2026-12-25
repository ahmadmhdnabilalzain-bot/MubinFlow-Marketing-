// Every job of the table names the ports it cannot work without, so a
// host that joins none is told so by name, never quietly.
import { describe, expect, it } from "vitest";
import { JOB_NEEDS, JOBS, missingPorts, unjoinedJobs } from "../src";

describe("what each job needs", () => {
  it("is named for every job of the table", () => {
    expect(Object.keys(JOB_NEEDS).sort())
      .toEqual(JOBS.map((j) => j.id).sort());
  });
  it("lists the jobs a host has not joined, with the ports", () => {
    const got = missingPorts(unjoinedJobs());
    expect(got).toContainEqual({ job: "pacing-watch", ports: ["pacing"] });
    expect(got).toContainEqual({ job: "disk-clean", ports: ["cleanDisk"] });
    expect(got.map((g) => g.job)).not.toContain("pacing-week");
  });
});
