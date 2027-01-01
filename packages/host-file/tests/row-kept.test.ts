// A question raised in a step that is then refused stays on file, and is
// there when the folder is opened again.
import { describe, expect, it } from "vitest";
import {
  marketingRaised, marketingRefuse, type MarketingStore,
} from "@payroll/marketing/marketing";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const A = "demo-bakery";

const raise = async (s: MarketingStore) =>
  (await s.create(A, "client-file", { client: A, number: "C-0009",
    strict: false, createdAt: "2026-12-06T09:00:00.000Z" } as never)).ok;

async function open(dir: string) {
  const r = await openFileHost(dir, { allowInsideRepository: true });
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

describe("a refused step", () => {
  it("keeps what it raised, across a close", async () => {
    const dir = await tempDir();
    const host = await open(dir);
    const got = await host.ports.store.transaction(A, async () => {
      marketingRaised(raise);
      return marketingRefuse("not-found", "no");
    });
    expect(got).toMatchObject({ ok: false, code: "not-found" });
    await host.close();
    const again = await open(dir);
    const kept = await again.ports.store.list(A, "client-file") as never as
      { records: unknown[] };
    expect(kept.records).toHaveLength(1);
    await again.close();
  });
});
