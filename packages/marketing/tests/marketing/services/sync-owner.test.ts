// Who is told of a client's account: the one named, else whoever said
// yes to the brief of a paid order, else whoever signed the terms.
import { describe, expect, it } from "vitest";
import { syncOwner } from "../../../src/marketing/services/sync-common";
import { syncRig } from "./sync-kit";

describe("the client's owner", () => {
  it("is the signer of the terms unless one is named", async () => {
    const r = await syncRig();
    const store = r.host.ports.store;
    const w = await store.create(r.client, "terms", { client: r.client,
      by: { userId: "u-signer", name: "Noor", role: "client-owner" },
      at: "2026-12-01T00:00:00Z", termsVersion: "1",
      wordingHash: "0".repeat(64) });
    if (!w.ok && w.code !== "exists") throw new Error(w.message);
    const ports = r.host.ports;
    expect(await syncOwner(ports, r.client)).toBe("u-signer");
    expect(await syncOwner(ports, r.client, "u-named")).toBe("u-named");
  });
});
