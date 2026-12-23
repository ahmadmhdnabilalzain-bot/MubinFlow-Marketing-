// Two orders opened at the same time each read their own flow's answer,
// and the process's log is left as it was.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { through } from "../src/website-open";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("the flow run for two orders at once", () => {
  it("keeps each answer apart and restores the log", async () => {
    const log = console.log;
    const flow = (ms: number, refuse: boolean) => ({ main: async () => {
      await wait(ms);
      console.log(`${refuse ? "REFUSED" : "OK"} after ${ms}`);
      if (refuse) process.exitCode = 1;
    } });
    const [a, b] = await Promise.all([through(flow(5, false), []),
      through(flow(20, true), [])]);
    expect(console.log).toBe(log);
    expect(a).toEqual({ refused: false, lines: ["OK after 5"] });
    expect(b).toEqual({ refused: true, lines: ["REFUSED after 20"] });
  });
});
