import { describe, expect, it } from "vitest";
import {
  copyProblem, hashBytes, higgsfieldDeleter, keptAfter, offerFor,
  retainAfterDelivery, type Deleter, type Delivered,
} from "../src";
import { enc, sha } from "./kit";

const ID = "d7e6c0f3-6699-4f6c-bb45-2ad7fd9158ff";
const H = sha("film bytes");
const base = (over: Partial<Delivered> = {}): Delivered => ({
  provider: "higgsfield", requestId: ID, piece: "p1", stepId: "s1",
  copies: [{ ref: "store/a.mp4", providerHash: H, storedHash: H }],
  storeKeepDays: 90, ...over });
const now = () => "2026-12-10T10:00:00Z";
const answer = (status: number): Deleter => async () => ({ status });

describe("deleting after delivery", () => {
  it("hashes bytes the way the checks expect", () => {
    expect(hashBytes(enc("film bytes"))).toBe(H);
  });
  it("deletes once the copy matches and records what stays", async () => {
    let calls = 0;
    const r = await retainAfterDelivery(base(), async (id) => {
      calls++; expect(id).toBe(ID); return { status: 200 };
    }, now);
    expect(calls).toBe(1);
    expect(r.outcome).toBe("deleted");
    expect(r.kept.map((k) => k.what)).toEqual(["our-copy",
      "billing-record"]);
    expect(r.kept[0]!.for).toBe("90 days");
    expect(r.kept[1]!.for).toBe("billing records are kept");
  });
  it("never deletes before the copy is verified", async () => {
    let calls = 0;
    const del: Deleter = async () => { calls++; return { status: 200 }; };
    const other = sha("other");
    for (const d of [base({ copies: [] }), base({ copies: [{ ref: "x",
      providerHash: H, storedHash: other }] }), base({ copies: [{ ref: "x",
      providerHash: "nope", storedHash: "nope" }] })]) {
      const r = await retainAfterDelivery(d, del, now);
      expect(r.outcome).toBe("not-verified");
      expect(r.kept.some((k) => k.what === "provider-copy")).toBe(true);
    }
    expect(calls).toBe(0);
    expect(copyProblem({ ref: "x", providerHash: H, storedHash: H }))
      .toBeNull();
  });
  it("keeps the provider's copy on record when it is not deleted",
    async () => {
      const r = await retainAfterDelivery(
        base({ providerExpiresAt: "2026-12-17T10:00:00Z" }),
        answer(503), now);
      expect(r.outcome).toBe("try-later");
      const k = r.kept.find((x) => x.what === "provider-copy")!;
      expect(k.for).toBe("until 2026-12-17T10:00:00Z");
      expect(keptAfter(base(), "failed").find((x) =>
        x.what === "provider-copy")!.for)
        .toBe("7 days after the request finished");
    });
  it("maps the pages' statuses and any other answer", async () => {
    const out = async (s: number) =>
      (await retainAfterDelivery(base(), answer(s), now)).outcome;
    expect(await out(404)).toBe("already-gone");
    expect(await out(409)).toBe("still-running");
    expect(await out(401)).toBe("failed");
  });
  it("turns a throw into data and scrubs the key", async () => {
    const r = await retainAfterDelivery(base(), async () => {
      throw new Error("network down for SECRETKEY");
    }, now, "SECRETKEY");
    expect(r.outcome).toBe("failed");
    expect(JSON.stringify(r)).not.toContain("SECRETKEY");
  });
  it("claims no deletion for a provider whose page was not read",
    async () => {
      let calls = 0;
      const r = await retainAfterDelivery(base({ provider: "google" }),
        async () => { calls++; return { status: 200 }; }, now);
      expect(r.outcome).toBe("not-offered");
      expect(calls).toBe(0);
      expect(offerFor("google").deletes).toBe(false);
      expect(r.kept.some((k) => k.what === "provider-copy")).toBe(true);
    });
  it("holds no prompt and no key in the record", async () => {
    const r = await retainAfterDelivery(base(), answer(200), now);
    expect(Object.keys(r).sort()).toEqual(["at", "kept", "note",
      "outcome", "piece", "provider", "record", "requestId", "stepId",
      "version"]);
  });
});

describe("the Higgsfield deleter", () => {
  it("sends one DELETE with the key in one header", async () => {
    const seen: any[] = [];
    const del = higgsfieldDeleter(async (r) => {
      seen.push(r); return { status: 200 };
    }, "id:secret");
    const r = await retainAfterDelivery(base(), del, now, "id:secret");
    expect(r.outcome).toBe("deleted");
    expect(seen).toEqual([{ method: "DELETE",
      url: `https://api.higgsfield.ai/requests/${ID}`,
      headers: { authorization: "Key id:secret" } }]);
  });
  it("sends nothing for an id that is not a UUID", async () => {
    let sent = 0;
    const del = higgsfieldDeleter(async () => {
      sent++; return { status: 200 };
    }, "k");
    const r = await retainAfterDelivery(
      base({ requestId: "../account" }), del, now);
    expect(sent).toBe(0);
    expect(r.outcome).toBe("failed");
  });
  it("reads the provider's detail from an error body", async () => {
    const del = higgsfieldDeleter(async () => ({ status: 422,
      body: enc(JSON.stringify({ detail: "bad id" })) }), "k");
    const r = await retainAfterDelivery(base(), del, now);
    expect(r.note).toContain("HTTP 422: bad id");
  });
});
