// A paid order is read back to its client, and only the client's own
// confirmation starts it. With no page to be had (the review is held),
// nothing is sent but the payment line and the team is told.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { answerReadBack, queuedMessages }
  from "@payroll/marketing-worker-service";
import { marketingIntakeSet, marketingIsConfirmWord }
  from "@payroll/marketing/marketing";
import { pgRecords } from "../src/kv";
import { readBackStep, type ReadBackMaker } from "../src/read-back-order";
import { CLIENT } from "./kit";
import { world } from "./order-world";

// an invented amount: the repository's table prices no logo
beforeAll(() => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "rb-")),
    "prices.json");
  fs.writeFileSync(file, JSON.stringify({ "logo-identity": "100.00" }));
  process.env["MARKETING_PRICES_FILE"] = file;
});

async function paidLogo(maker: ReadBackMaker) {
  const paid: string[] = [];
  const w = await world("logo-identity", () => ({ readBack: { page: maker },
    logo: { id: "logo", owns: () => true, paid: async (p) => {
      paid.push(p.order);
      return { ok: true }; } } }));
  expect(await w.s.callback(w.ev.body, w.ev.signature))
    .toMatchObject({ ok: true });
  await w.round();
  const records = pgRecords(w.h.db, w.h.time.iso);
  const step = readBackStep(w.h, { page: maker });
  const told = async () => (await queuedMessages(records, CLIENT))
    .map((m) => m.en);
  const matter = async () => (await records.get<{ status: string }>(
    "senior-queue", `${CLIENT}/read-back/${w.order}`))?.status;
  return { ...w, records, paid, step, told, matter };
}

const PAGE: ReadBackMaker = async (o) => ({
  en: `A logo for your business${o.corrections.join("")}.`,
  ar: "شعار لنشاطك التجاري." });
const say = (w: Awaited<ReturnType<typeof paidLogo>>, text: string) =>
  answerReadBack(w.records, CLIENT, w.order, { text, by: "u1",
    at: w.h.time.iso(), isWord: (t) => t === "confirm" });

describe("the read-back of a paid order", () => {
  it("is sent at once and holds the order until confirmed", async () => {
    const w = await paidLogo(PAGE);
    await w.step.run();
    expect(w.paid).toEqual([]);
    expect((await w.told()).join(" ")).toContain("A logo for your business");
    expect(await say(w, "confirm")).toBe("confirmed");
    await w.step.run();
    await w.round();
    expect(w.paid).toEqual([w.order]);
    await w.h.close();
  }, 60_000);

  it("is made again with what the client corrects", async () => {
    const w = await paidLogo(PAGE);
    await w.step.run();
    expect(await say(w, " Not blue")).toBe("corrected");
    await w.step.run();
    expect((await w.told()).join(" ")).toContain("Not blue");
    expect(w.paid).toEqual([]);
    await w.h.close();
  }, 60_000);

  it("takes only a plain word for a confirmation", async () => {
    const w = await paidLogo(PAGE);
    await w.step.run();
    const isWord = marketingIsConfirmWord.bind(null,
      marketingIntakeSet("website"));
    for (const [text, is] of [["Confirm, but not blue", "corrected"],
      ["Confirmed", "confirmed"]] as const) {
      await w.step.run();
      expect(await answerReadBack(w.records, CLIENT, w.order,
        { text, by: "u1", at: w.h.time.iso(), isWord })).toBe(is);
    }
    await w.h.close();
  }, 60_000);

  it("with no page to be had, tells the team, not the client", async () => {
    const w = await paidLogo(async () => null);
    await w.step.run();
    expect(await w.matter()).toBe("open");
    expect((await w.told()).filter((t) => !t.startsWith("We have your order.")))
      .toEqual([]);
    expect(w.paid).toEqual([]);
    await w.h.close();
  }, 60_000);

  it("names a missing service as the reason, not an unreadable record",
    async () => {
      const w = await paidLogo(PAGE);
      const got = await w.h.ports.store.get(CLIENT, "signup-order",
        w.order);
      if (!got.ok) throw new Error(got.message);
      const { service: _none, ...rest } = got.record;
      expect(await w.h.ports.store.replace(CLIENT, "signup-order", rest,
        got.version)).toMatchObject({ ok: true });
      await w.step.run();
      const held = await w.records.get<{ reasons: string[] }>(
        "senior-queue", `${CLIENT}/read-back/${w.order}`);
      expect(held!.reasons.join(" "))
        .toContain("no service is set for the paid order");
      await w.h.close();
    }, 60_000);
});
