// A client of the app's own order flow whose brief says nothing of who
// buys (LEDGER 4zd): the signed brief is read by the app's own reader,
// the parts are asked for, then drafted and marked ours, and the pieces
// are made. No order stops on an unanswered question.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { profileRecords } from "../src/client-profile";
import { pgRecords } from "../src/kv";
import { briefOfBook, socialBookPorts } from "../src/social-ports";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { CLIENT } from "./kit";
import { pay, world } from "./social-world";

const POST = { kind: "post", platform: "instagram", day: "2026-12-28",
  picture: "A car on a lift in daylight",
  caption: { en: "Your brakes, checked while you wait." },
  hashtags: ["#UAE", "#CarRepair", "#FalajMotors"] };

async function signGarage(h: Awaited<ReturnType<typeof world>>["h"],
  job: string) {
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const body = f["body"] as Record<string, unknown>;
  const { positioning: _p, ...rest } = body;
  await h.ports.store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: job, envelope: { ...base, client: CLIENT, version: 1,
      status: "signed-off" }, body: { ...rest,
      snapshot: { ...rest["snapshot"] as object, tradeName: "Falaj Motors",
        serviceLines: ["car repair"] },
      sectorWords: "car repair in Ajman" } } as never);
}

describe("an app order with nothing said of who buys", () => {
  it("is drafted, marked ours, and made", async () => {
    const { h, s, order, job } = await world({ brief: false });
    await signGarage(h, job!);
    await pay(h, s, order);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "buyer-"));
    const told: Record<string, unknown>[] = [];
    const { socialOrderWiring } = await import(
      "../../../tools/lib/social-order-wiring.mjs" as string);
    const { ports } = await socialOrderWiring({
      records: pgRecords(h.db, h.time.iso), profile: profileRecords(h),
      model: "stand-in", base: dir, jobsRoot: path.join(dir, "jobs"),
      briefOf: briefOfBook(h), memory: false, standIns: true,
      catalogue: "",
      pictures: async () => ({ bytes: Buffer.from("x"), standIn: true }),
      positioner: async () => ({ buyer: { who: "Drivers in Ajman",
        source: "drafted by us, not yet confirmed by the client",
        drafted: true } }),
      agents: { write: async (b: Record<string, unknown>) => {
        told.push(b); return [{ ...POST }]; },
      seat: async () => ({ ok: true }),
      repair: async (_b: unknown, p: unknown) => p,
      revise: async (_b: unknown, p: unknown) => p } });
    const app = socialBookPorts(h, ports);
    expect(await app.buyerGaps!(CLIENT, order)).toContain("buyer");
    const made = await app.makeSet(CLIENT, order, 1, h.time.iso());
    expect(made.ok ? "" : made.message).toBe("");
    expect(told[0]!["positioningNote"]).toMatch(/drafted/i);
    expect(JSON.stringify(told[0]!["positioning"])).toMatch(/Ajman/);
  }, 60_000);
});
