// LEDGER 5dp: a ruling shows the order file's amendments among the
// client's words by date, and what stands now counts them.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { forOrder } from "../src/order-words";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { freshDb, host } from "./kit";

const JOB = "C-0001-J001";

it("puts an amendment in the one dated list", async () => {
  const h = await host(await freshDb());
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "amended-"));
  const dir = path.join(root, "clients", "C-0001", "jobs", `${JOB}-site`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "order.json"), JSON.stringify({
    amendments: [{ date: "2026-12-03", by: "Client", said: "NO GOLD NOW",
      changes: [{ kind: "brand", action: "change", name: "colour" }] }] }));
  const chat = (text: string, day: string) =>
    ({ from: "client", text, at: `${day}T09:00:00.000Z` });
  const record = { client: "c1", order: "w1", service: "website",
    turns: [chat("ADD GOLD", "2026-12-01"),
      chat("SAME DAY", "2026-12-03"),
      chat("BIGGER LOGO", "2026-12-05")] };
  const store = new Proxy(h.ports.store, { get: (s, k) => k !== "list"
    ? Reflect.get(s, k) : (c: string, kind: string, keep?: never) =>
      kind === "intake-chat"
        ? Promise.resolve({ ok: true, records: [{ record }] })
        : s.list(c, kind as never, keep) });
  const own = { ...h, ports: { ...h.ports, store } } as typeof h;
  const shown = await forOrder(own, "c1", "w1", "website", () => asRuling(
    async () => chatFirst(async () => ruledTask("q", { job: JOB, root }))));
  expect(shown).toMatch(
    // a day with no time: after that day's words
    /SAME DAY[^\n]*\n2026-12-03, Client: NO GOLD NOW[^\n]*\n[^\n]*BIGGER/);
  expect(shown).not.toMatch(/later changes on this order/);
}, 120_000);
