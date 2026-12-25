// The one place the host joins the jobs' ports, and what its health
// report says of a job whose port is missing.
import { describe, expect, it } from "vitest";
import { jobPorts, wiringOf } from "../src";
import { freshDb, host } from "./kit";

const partsOf = async (env: Record<string, string>) => {
  const h = await host(await freshDb());
  const w = await wiringOf(h, env);
  const parts = new Map(h.report().parts.map((p) => [p.id, p]));
  await h.close();
  return { w, parts, ports: jobPorts(h, w) };
};

describe("the jobs' ports on this host", () => {
  it("joins the pacing watch and, with the key, the voice check",
    async () => {
      const off = await partsOf({});
      expect(off.ports.pacing).toBeDefined();
      expect(off.ports.watchVoices).toBeUndefined();
      const on = await partsOf({ ELEVENLABS_API_KEY: "stand-in" });
      expect(on.ports.watchVoices).toBeDefined();
      expect(on.parts.get("job:voice-watch")?.state).toBe("on");
    });
  it("joins the disk clean where the jobs have a folder", async () => {
    const { ports, parts } = await partsOf({ MF_JOBS_ROOT: "/nowhere" });
    expect(ports.cleanDisk).toBeDefined();
    expect(parts.get("job:disk-clean")?.state).toBe("on");
  });
  it("fails the health check of a job by name", async () => {
    const { parts } = await partsOf({});
    for (const [job, port] of [["voice-watch", "watchVoices"],
      ["disk-clean", "cleanDisk"], ["website-order", "websiteOrders"],
      ["search-order", "searchOrders"]]) {
      const p = parts.get(`job:${job}`);
      expect(p?.state, job).toBe("not-connected");
      expect(p?.note, job).toContain(port);
    }
    expect(parts.get("job:read-day")?.state).toBe("on");
  });
});
