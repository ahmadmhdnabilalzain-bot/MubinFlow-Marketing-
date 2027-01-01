// A question raised in a step that is then refused stays on file.
import { describe, expect, it } from "vitest";
import {
  marketingRaised, marketingRefuse, type MarketingStore,
} from "@payroll/marketing/marketing";
import { freshHost } from "./kit";

const A = "demo-bakery";

const raise = (id: string) => async (s: MarketingStore) =>
  (await s.create(A, "client-file", { client: A, number: id,
    strict: false, createdAt: "2026-12-06T09:00:00.000Z" } as never)).ok;

describe("a refused step", () => {
  it("keeps what it raised, filed after the refusal", async () => {
    const { host } = await freshHost();
    const store = host.ports.store;
    const got = await store.transaction(A, async () => {
      marketingRaised(raise("C-0009"));
      return marketingRefuse("not-found", "no");
    });
    expect(got).toMatchObject({ ok: false, code: "not-found" });
    expect((await store.list(A, "client-file") as never as
      { records: unknown[] }).records).toHaveLength(1);
    await host.close();
  });
});
