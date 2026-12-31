// A card prompt the second reading refused twice, released on the team's
// row, on the real runner and port: the writer is asked anew and the
// picture bought; words that are no go-on buy nothing. Stand-ins only.
import { briefOnFile, KIT_ORDER, orderOnFile }
  from "./brief-on-file";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { marketingAnswerAlarm, marketingOpenJob }
  from "@payroll/marketing/marketing";
import { runnerSteps, runnerTick } from "../src";
import {
  chatOnFile, freshDb, hand, host,
} from "./kit";

const repo = path.resolve(import.meta.dirname, "../../..");
const lib = (f: string) => import(path.join(repo, "tools/lib", f));
const C = "acme";

/** A paid card order whose prompts are refused until `open`. */
async function rig() {
  const clock = hand();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(clock());
  const kit = await lib("card-steps-testkit.mjs");
  const { websiteOrderPort, jobNumberOf } =
    await lib("website-order-port.mjs");
  const { CARDS } = await lib("card-deps.mjs");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pp-jobs-"));
  fs.mkdirSync(path.join(root, "clients/C-0012/jobs/C-0012-J001-site"),
    { recursive: true });
  process.env["MF_JOBS_ROOT"] = root;
  process.env["MF_SPEND_ROOT"] = path.join(root, "spend");
  const file = kit.cardOrder({ jobNumber: "C-0012-J001" });
  const { deps } = kit.standInDeps(file);
  deps.jobsRoot = root;
  const n = { open: false, after: 0, pictures: 0 };
  const real = deps.ask, img = deps.image;
  deps.ask = async (q: { prompting?: string }) => {
    if (!q.prompting) return real(q);
    if (n.open) n.after += 1;
    else if (q.prompting === "review") {
      return { costUsd: 0, text: "I refuse this prompt." };
    }
    return real(q);
  };
  deps.image = async (a: unknown) => { n.pictures += 1; return img(a); };
  const job = jobNumberOf(file, "acme-clinics");
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create("operator-own", "client-number", {
    client: "operator-own", n: 12, owner: C, at: h.time.iso() } as never);
  await h.ports.store.create(C, "client-file", { client: C,
    number: "C-0012", strict: false, createdAt: h.time.iso() } as never);
  await orderOnFile(h.ports.store as never, C);
  await chatOnFile(h, KIT_ORDER, C);
  await marketingOpenJob({ store: h.ports.store, now: h.time.iso } as never,
    { client: C, kind: "website", title: "Site", order: KIT_ORDER,
      by: { kind: "agent", id: "creative-director" } });
  await briefOnFile(h.ports.store as never, C, job);
  const order = { files: (c: string) => (c === C ? { [job]: file } : {}),
    tools: { port: websiteOrderPort, picks: () => null, jobNumberOf,
      flow: { main: async () => {} } },
    makers: { [CARDS]: deps } } as never;
  const tick = async (min: number) => {
    clock.add(min * 60_000);
    vi.setSystemTime(clock());
    await runnerTick(h, runnerSteps(h, { order, env: process.env }, "w")
      .filter((x) => x.id === "jobs" || x.id === "job-rows"), "w");
  };
  const open = async () => {
    const got = await h.ports.store.list(C, "alarm", (a) => !a.closedAt);
    return got.ok ? got.records.map((x) => x.record) : [];
  };
  const answer = async (said: object) => {
    const rows = (await open()).filter((r) => r.subject.startsWith("run "));
    for (const r of rows) {
      await marketingAnswerAlarm(h.ports.store, C, r.kind, r.subject,
        h.time.iso(), "account-manager",
        { kind: "action", ...said } as never);
    }
  };
  return { n, tick, open, answer };
}

describe("a refused card prompt, released", () => {
  it("has one row, buys nothing on words, one picture a go-on",
    async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const r = await rig();
      for (let i = 0; i < 16; i += 1) await r.tick(15);
      const held = r.n.pictures;
      const rows = await r.open();
      // the three shown cards: each held one is one matter, one row
      expect(rows.map((x) => x.subject.split(" ")[0]))
        .toEqual(rows.map(() => "run"));
      r.n.open = true;
      await r.answer({ words: "Do not buy it yet." });
      for (let i = 0; i < 12; i += 1) await r.tick(5);
      expect(r.n.pictures).toBe(held);
      await r.answer({ words: "Make it again.", goOn: true });
      for (let i = 0; i < 36; i += 1) await r.tick(5);
      expect(r.n.after).toBeGreaterThan(0);
      expect(r.n.pictures).toBe(held + rows.length);
      expect(await r.open()).toEqual([]);
      vi.useRealTimers();
    }, 250_000);
});
