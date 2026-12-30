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

const FLAT = { d30: 9000, d60: 9000, d90: 9000 };
/** A target of 9000 reach in 30 days, from 1 December, held flat. */
const reach = [{ period: "2026-12", startsOn: "2026-12-01",
  chosen: "standard", tiers: [{ tier: "standard", rows: [{
    platform: "instagram", measure: "Reach", baseline: { value: 9000 },
    low: FLAT, high: FLAT }] }] }];
/** A store with the targets and a reading of `reached` on each day. */
const read = (days: string[], reached: number, standing: string) => ({
  get: async () => ({ ok: true, record: { standing }, version: 1 }),
  list: async (_c: string, kind: string) => ({ ok: true,
    records: (kind === "targets" ? reach : days.map((day) => ({ day,
      platform: "instagram", state: "read",
      figures: { reach: reached } })))
      .map((record) => ({ record, version: 1 })) }) });
/** The days of the week after the row's own week 50 (7 to 13 Dec). */
const NEXT = ["14", "15", "16", "17"].map((d) => `2026-12-${d}`);
const WEEK = "instagram/Reach/2026-W50";
const weekStands = (store: unknown, at: string) => marketingCauseStands(
  store as never, row("week-behind", WEEK), at);

describe("a week's row", () => {
  it.each(["on-the-path", "not-read", "ahead"])(
    "stands the next day, whatever the standing says (%s)",
    async (standing) => {
      expect(await weekStands(read(NEXT, 9000, standing),
        "2026-12-15T06:00:00.000Z")).toContain("no later week");
    });
  it("is gone once a later finished week is on the line", async () => {
    expect(await weekStands(read(NEXT, 9000, "behind"),
      "2026-12-21T06:00:00.000Z")).toBeNull();
  });
  it("stands where the later week is behind too", async () => {
    expect(await weekStands(read(NEXT, 10, "on-the-path"),
      "2026-12-21T06:00:00.000Z")).toContain("behind too");
  });
  it("stands where the later week was not read", async () => {
    expect(await weekStands(read(NEXT.slice(0, 2), 9000, "on-the-path"),
      "2026-12-21T06:00:00.000Z")).toContain("could not be judged");
  });
});
