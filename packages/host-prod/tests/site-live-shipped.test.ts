// "Your website is live" on the shipped server's own runner step: the
// client hosts the site wherever they like (we never host, 4qt), so it
// is live when their domain serves the approved pages over HTTPS. No
// setting of ours says where that must be.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { writeBuild } from "@payroll/marketing-site-deploy";
import { marketingOpenJob } from "@payroll/marketing/marketing";
import { runnerSteps } from "../src/runner-steps";
import { CLIENT, freshDb, hand, host } from "./kit";

const DOMAIN = "demobakery.example";
const PAGE = "<h1>Demo Bakery</h1>";

afterEach(() => vi.unstubAllGlobals());

/** A server with one delivered job whose domain serves `served`. */
async function world(served: () => string | null) {
  vi.stubGlobal("fetch", async (url: string) => {
    const body = served();
    if (body === null || !url.startsWith(`https://${DOMAIN}/`)) {
      throw new Error("no answer");
    }
    return new Response(body);
  });
  const builds = fs.mkdtempSync(path.join(os.tmpdir(), "site-live-"));
  const now = hand();
  const h = await host(await freshDb(), { now });
  const env = { store: h.ports.store, now: h.time.iso };
  const at = h.time.iso();
  await h.ports.store.create("operator-own", "client-number",
    { client: "operator-own", n: 1, owner: CLIENT, at });
  await h.ports.store.create(CLIENT, "client-file",
    { client: CLIENT, number: "C-0001", strict: false, createdAt: at });
  const job = await marketingOpenJob(env, { client: CLIENT,
    kind: "website", title: "Site", by: { kind: "system", id: "test" } });
  if (!job.ok) throw new Error(job.message);
  const JOB = job.job.number;
  writeBuild({ root: builds, name: JOB.toLowerCase() },
    [{ path: "index.html", bytes: new TextEncoder().encode(PAGE) }]);
  const made = await h.ports.store.create(CLIENT, "job-hosting", {
    client: CLIENT, jobNumber: JOB, host: "godaddy",
    registrar: "Example Registrar", domain: DOMAIN, dnsHolder: "godaddy",
    at: h.time.iso(), by: { kind: "system", id: "test" } });
  expect(made.ok ? "" : made.message).toBe("");
  // a new runner each time, as after a restart
  const run = async (days: number) => {
    for (let d = 0; d < days; d += 1) {
      await runnerSteps(h, { builds }, "runner")
        .find((s) => s.id === "scheduler")!.run();
      now.add(86_400_000);
    }
  };
  const told = async () => {
    const l = await h.ports.store.list(CLIENT, "client-message");
    return l.ok ? l.records.map((x) => x.record.reason)
      .filter((r) => r.startsWith("site-")) : [];
  };
  return { run, told };
}

it("identical pages: live, told once, not again after restarts",
  async () => {
    const w = await world(() => PAGE);
    await w.run(3);
    expect(await w.told()).toEqual(["site-live"]);
  });

it.each([["one page differs", (): string => "<h1>Parked</h1>"],
  ["the domain does not answer", (): null => null]] as const)(
  "%s: not live, told once that we still wait", async (_n, served) => {
    const w = await world(served);
    await w.run(40);
    expect(await w.told()).toEqual(["site-waiting"]);
  });
