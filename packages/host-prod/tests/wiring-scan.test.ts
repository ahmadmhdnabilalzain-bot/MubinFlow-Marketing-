// Nothing the worker service can run is left out of the host's start
// unsaid: each hook of `createService`, each member of its host and each
// clock job is either joined here or named with why not.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { missingPorts } from "@payroll/marketing-worker-service";
import { wiringOf } from "../src";
import { jobPorts } from "../src/job-ports";
import { serviceHost } from "../src/service-host";
import { freshDb, host } from "./kit";

const file = (p: string) => readFileSync(path.resolve(
  import.meta.dirname, "../..", p), "utf8");
const SERVICE = file("worker-service/src/service.ts");
const TYPES = file("worker-service/src/types.ts");

/** The members a type declares, by name. */
const members = (src: string, head: string) => [...src.slice(
  src.indexOf(head), src.indexOf("\n}", src.indexOf(head)))
  .matchAll(/^ {2}(\w+)\??[:(]/gm)].map((m) => m[1]!);

/** The names a `createService({ ... })` call passes. */
function passed(src: string): string[] {
  const from = src.indexOf("createService({");
  const call = src.slice(from, src.indexOf("});", from));
  return [...call.matchAll(/(?:^ {4}|^ {2}|\{ )(\w+)(?=[:,])/gm),
    ...call.matchAll(/(?:^ {2}|\b)(host), /gm),
    ...call.matchAll(/, (records)\b/gm)].map((m) => m[1]!);
}

/** Hooks of the service the host does not pass, and why. */
const NOT_PASSED: Record<string, string> = {
  timed: "the clock's runner runs the scheduler as its own step",
  settings: "the service's own defaults hold on the server",
  maySpend: "the service's own gate, from the store, holds",
  promises: "the runner's own step keeps the promised days",
};

/** Jobs a host with no vendor or folder configured cannot run. */
const NOT_JOINED: Record<string, string> = {
  "voice-watch": "needs the voice vendor's key",
  "website-order": "needs the order wiring (folders and builder)",
  "search-order": "needs the search wiring",
  "social-insights": "needs the scheduling vendor",
  "schedule-order": "needs the scheduling vendor",
  "ads-listen": "no comment reader is joined to the server yet",
  "ads-commerce": "no catalogue door is joined to the server yet",
  "disk-clean": "needs the job folders' root",
};

describe("the host's start against the worker service", () => {
  it("passes every hook of the service, or says why not", () => {
    const hooks = members(SERVICE, "export type ServiceOptions = {");
    expect(hooks).toContain("watched");
    const run = passed(file("host-prod/src/worker.ts"));
    expect(hooks.filter((h) => !run.includes(h) && !(h in NOT_PASSED)))
      .toEqual([]);
    expect(Object.keys(NOT_PASSED).filter((h) => run.includes(h)))
      .toEqual([]);
    // and nothing the folder service runs is missing on the server
    expect(passed(file("worker-service/src/cli.ts"))
      .filter((h) => !run.includes(h) && !(h in NOT_PASSED))).toEqual([]);
  });

  it("gives the service every member of its host", async () => {
    const h = await host(await freshDb());
    const have = Object.keys(serviceHost(h));
    const want = members(TYPES, "export interface ServiceHost {");
    expect(want).toContain("runDue");
    expect(want.filter((m) => !have.includes(m))).toEqual([]);
  });

  it("joins every clock job, or names what it lacks", async () => {
    const h = await host(await freshDb());
    const lacking = missingPorts(jobPorts(h, await wiringOf(h, {})))
      .map((m) => m.job);
    expect(lacking.sort()).toEqual(Object.keys(NOT_JOINED).sort());
  });
});
