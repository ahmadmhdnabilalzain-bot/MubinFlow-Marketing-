// The answer to a website order's held row reaches the order's own port
// on the production runner: told to nobody, the row never ends.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { runnerSteps, runnerTick, type OrderDeps } from "../src";
import {
  chatOnFile, CLIENT, freshDb, hand, host,
} from "./kit";

const ORDER = "o-1", MATTER = "website-design";

/** A port whose one step is held until its row is answered. */
function port(said: { matter: string; words: string }[]) {
  return { orders: async () => [ORDER],
    state: async () => ({ step: "website-build" }),
    maySpend: async () => ({ ok: true }),
    release: async (_c: string, _o: string, s: { matter: string;
      words: string }) => { said.push(s); },
    run: async () => (said.length ? { ok: true }
      : { ok: false, code: "held", message: "held", held: [{ order: ORDER,
        matter: MATTER, why: "Held.", at: "2026-12-07T09:00:00.000Z",
        to: "account-manager" }] }) };
}

describe("a website order's held row, answered", () => {
  it("reaches the order's port on the runner's tick", async () => {
    const clock = hand();
    const h = await host(await freshDb(), { now: clock });
    const at = h.time.iso();
    await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0012", strict: false, createdAt: at });
  await chatOnFile(h, ORDER);
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "wr-")),
      "order.json");
    fs.writeFileSync(file, JSON.stringify({ orderId: ORDER }));
    const said: { matter: string; words: string }[] = [];
    const order = { files: () => ({ [ORDER]: file }), tools: {
      port: () => port(said), picks: () => null,
      jobNumberOf: () => ORDER, flow: null } } as unknown as OrderDeps;
    const tick = async () => {
      clock.add(10 * 60_000);
      await runnerTick(h, runnerSteps(h, { order, env: {} }, "w")
        .filter((x) => x.id === "jobs"), "w");
    };
    await tick();
    const open = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.includes(MATTER));
    if (!open.ok) throw new Error("unread");
    expect(open.records).toHaveLength(1);
    const ok = await marketingAnswerAlarm(h.ports.store, CLIENT,
      "talk-held", open.records[0]!.record.subject, h.time.iso(),
      "account-manager", { kind: "action", words: "Ask again.",
        goOn: true });
    expect(ok).toEqual({ ok: true });
    await tick();
    expect(said).toMatchObject([{ matter: MATTER, words: "Ask again." }]);
  }, 60_000);
});
