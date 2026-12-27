// The checks behind a person's "dealt with": a lapse is not mended by the
// platform being unlinked, and a post's row waits for the post.
import { describe, expect, it } from "vitest";
import { marketingCauseStands } from "../../../src/marketing";
import { m2aRig } from "./m2a-kit";

const C = "demo-bakery";
const AT = "2026-12-10T09:00:00.000Z";
const row = (kind: string, subject: string) =>
  ({ client: C, kind, subject }) as never;
const stands = async (store: any, kind: string, subject: string) =>
  marketingCauseStands(store, row(kind, subject), AT);

/** A store holding these records; anything else is not found. */
const holding = (records: Record<string, object>, list: object[] = []) => ({
  get: async (_c: string, kind: string, id: string) =>
    records[`${kind}/${id}`]
      ? { ok: true, record: records[`${kind}/${id}`], version: 1 }
      : { ok: false, code: "not-found" },
  list: async () => ({ ok: true, records: list.map((record) =>
    ({ record, version: 1 })) }) });

const targets = (platform: string) => [{ period: "2026-12",
  chosen: "standard", tiers: [{ tier: "standard",
    rows: [{ platform }] }] }];
const lapse = "instagram/2026-12-12";

describe("a lapse with no link", () => {
  it.each([["no connection", {}], ["revoked",
    { "connection/instagram": { state: "revoked" } }]])(
    "%s stands while the plan has the platform", async (_n, records) => {
      const s = holding(records, targets("instagram"));
      expect(await stands(s, "grant-lapse", lapse)).toContain("not linked");
    });
  it("is gone where the plan no longer has it", async () => {
    const s = holding({}, targets("tiktok"));
    expect(await stands(s, "grant-lapse", lapse)).toBeNull();
  });
  it("is gone once linked again for long enough", async () => {
    const s = holding({ "connection/instagram": { state: "linked",
      lapsesOn: "2027-03-01" } }, targets("instagram"));
    expect(await stands(s, "grant-lapse", lapse)).toBeNull();
  });
});

describe("a post's row", () => {
  it.each(["draft", "scheduled", "failed"])("stands while %s",
    async (state) => {
      const s = holding({ "post/p1": { state } });
      expect(await stands(s, "post-behind", "p1")).toContain("neither out");
    });
  it.each(["public", "removed"])("is dealt with when %s", async (state) => {
    const s = holding({ "post/p1": { state } });
    expect(await stands(s, "post-behind", "p1")).toBeNull();
  });
  it("reads the real store", async () => {
    const r = await m2aRig();
    expect(await stands(r.ports.store, "post-behind", "nothing")).toBeNull();
  });
});
