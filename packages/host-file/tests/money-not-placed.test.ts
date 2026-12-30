// A money record in a state that has been removed is not listed, but it
// is never dropped in silence: one error line with its id and state, and
// the client's record says how many could not be placed.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { marketingClientRecord } from "@payroll/marketing/marketing";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const C = "demo-bakery";
const ORDER = "11111111-1111-4111-8111-111111111111";
const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });
const charge = (providerRef: string) => ({ providerRef, client: C,
  amount: "100.00", state: "succeeded", refundedAmount: "0.00",
  idempotencyKey: `key-${providerRef}`, at: "2026-12-01T09:00:00.000Z" });

describe("money records in a removed state", () => {
  it("are logged once each and counted", async () => {
    const dir = await tempDir();
    const one = await open(dir);
    if (!one.ok) throw new Error(one.message);
    const store = one.host.ports.store;
    const made = [
      await store.create(C, "client-file",
        { client: C, number: "C-0001",
        strict: false, createdAt: "2026-12-01T09:00:00.000Z" } as never),
      await store.create(C, "provider-charge", charge("pi_held") as never),
      await store.create(C, "provider-charge", charge("pi_let_go") as never),
      await store.create(C, "provider-charge", charge("pi_paid") as never),
    ];
    made.push(await store.create(C, "service-order", { id: ORDER,
      client: C, route: "logo", state: "inquiry", inquiry: "brief",
      openedAt: "2026-12-01T09:00:00.000Z" } as never));
    expect(made.map((m) => m.ok)).toEqual([true, true, true, true, true]);
    await one.host.close();
    // as the code of the time wrote them
    const path = join(dir, "store", `${C}.jsonl`);
    const state: Record<string, string> =
      { pi_held: "authorised", pi_let_go: "released" };
    const lines = (await readFile(path, "utf8")).trim().split("\n")
      .map((line) => {
        const o = JSON.parse(line);
        for (const op of o.ops) {
          const r = op.args[1];
          if (state[r?.providerRef]) r.state = state[r.providerRef];
          if (r?.id === ORDER) r.route = "profile";
        }
        delete o.sum;
        return canonTop({ ...o, sum: sumTop(o) });
      });
    await writeFile(path, `${lines.join("\n")}\n`);
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const two = await open(dir);
    if (!two.ok) throw new Error(two.message);
    const s = two.host.ports.store;
    const first = await marketingClientRecord(s, C);
    const again = await marketingClientRecord(s, C);
    const listed = await s.list(C, "provider-charge");
    await two.host.close();
    const lines_ = said.mock.calls.map((c) => String(c[0]))
      .filter((l) => l.includes("money-record-not-read"));
    said.mockRestore();
    expect(listed.ok && listed.records.map((r) => r.record.providerRef))
      .toEqual(["pi_paid"]);
    expect(first.ok && first.record.moneyNotPlaced).toBe(3);
    expect(again.ok && again.record.moneyNotPlaced).toBe(3);
    const byId = (a: { id: string }, b: { id: string }) =>
      a.id.localeCompare(b.id);
    expect(lines_.map((l) => JSON.parse(l)).sort(byId)).toEqual([
      { event: "money-record-not-read", client: C,
        collection: "provider-charge", id: "pi_held",
        state: "authorised" },
      { event: "money-record-not-read", client: C,
        collection: "provider-charge", id: "pi_let_go",
        state: "released" },
      { event: "money-record-not-read", client: C,
        collection: "service-order", id: ORDER, state: "inquiry",
        route: "profile" }].sort(byId));
  });
});
