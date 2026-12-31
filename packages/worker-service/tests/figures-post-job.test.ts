// A post that ran behind raises its alarm with the job of the documents
// it was built from, so the alarm holds that order and no other.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob,
} from "@payroll/marketing/marketing";
import { MARKETING_POST_FIGURES } from "@payroll/contract";
import { uid, fx } from "../../marketing/tests/marketing/kit";
import { fileCited } from
  "../../marketing/tests/marketing/services/inputs-kit";
import { afterPost72 } from "../src/figures-after";

const C = "demo-bakery", AT = "2026-12-10T03:00:00.000Z";
const JOB = "C-0001-J001";

/** The calendar the post fixture was built from. */
const calendar = () => JSON.parse(readFileSync(new URL(
  "../../contract/tests/fixtures/marketing/content-calendar.json",
  import.meta.url), "utf8"), (_k, v) =>
  v && Array.isArray(v.$lines) ? v.$lines.join(" ") : v);

async function alarmFor(jobNumber: string | undefined) {
  const store = marketingMemoryStore();
  const made = async (w: Promise<any>) => {
    const r = await w;
    if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  };
  await made(store.create(C, "client-file", { client: C,
    number: "C-0001", strict: false, createdAt: AT }));
  const opened = await marketingOpenJob({ store, now: () => AT }, {
    client: C, kind: "website", title: "Site",
    by: { kind: "agent", id: "operations-manager" } }) as any;
  expect(opened.job.number).toBe(JOB);
  const post = fx("post", C, { id: uid(9) }) as any;
  await made(store.create(C, "post", post));
  const doc = calendar();
  const filed = { client: C, ...(jobNumber ? { jobNumber } : {}),
    period: "2026-12-01-31d", body: doc.body, envelope: { ...doc.envelope,
      client: C, version: post.builtFrom[0].version } };
  await fileCited(store, C, filed);
  await made(store.create(C, "document", filed));
  for (let n = 9; n <= 15; n += 1) {
    const day = String(n === 9 ? 6 : n - 9).padStart(2, "0");
    await made(store.create(C, "post-reading", { client: C, post: uid(n),
      platform: "instagram", kind: "image", mark: "72h",
      postedAt: `2026-12-${day}T08:00:00.000Z`, dueAt: AT, readAt: AT,
      state: "read", source: { platform: "instagram", via: "insights" },
      figures: Object.fromEntries(MARKETING_POST_FIGURES.map((f) =>
        [f, n === 9 ? 5 : 1000])) } as never));
  }
  await afterPost72({ store, now: async () => AT } as never, C, uid(9));
  const got = await store.get(C, "alarm", `post-behind/${uid(9)}`) as any;
  expect(got.ok).toBe(true);
  return got.record;
}

describe("the job of a late post's alarm", () => {
  it("is the job its documents name", async () => {
    expect((await alarmFor(JOB)).jobNumber).toBe(JOB);
  });
  it("is none where they name none", async () => {
    expect((await alarmFor(undefined)).jobNumber).toBeUndefined();
  });
});
