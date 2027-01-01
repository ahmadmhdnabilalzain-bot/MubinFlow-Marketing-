// The store's `post` record of a send that succeeded (LEDGER 4uo): the
// figures readers (1 hour, 24 hours, 72 hours, 7 days) look for a post
// in state public with the platform's own id and the time it goes out,
// and the scheduling order alone knew of it. Written once for a post:
// a send tried again finds the record and leaves it.
import { createHash } from "node:crypto";
import { marketingPeriodHas } from "@payroll/contract";
import type { SchedulePorts } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";

type SentPost = Parameters<NonNullable<SchedulePorts["posted"]>>[0];

const idOf = (p: SentPost) => {
  const h = createHash("sha256").update([p.client, p.order, p.piece,
    p.platform, p.accountId].join("\u0000")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** A file name the store accepts as a reference, or none. */
const fileRef = (n: string) => /^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/.test(n)
  ? [n] : [];

/** The version of the calendar the send was made from: that of the job
 * of its order, else one naming no job, of the day it goes out. */
async function calendarOf(h: ProdHost, p: SentPost): Promise<number> {
  const jobs = await h.ports.store.list(p.client, "job",
    (j) => j.order === p.order);
  const cals = await h.ports.store.list(p.client, "document",
    (d) => d.envelope.artifact === "content-calendar"
      && ["signed-off", "released"].includes(d.envelope.status));
  if (!jobs.ok || !cals.ok) {
    throw new Error("the post record's calendar could not be read");
  }
  const job = jobs.records[0]?.record.number;
  const own = cals.records.map((r) => r.record)
    .filter((d) => d.jobNumber === job);
  const all = own.length ? own : cals.records.map((r) => r.record)
    .filter((d) => d.jobNumber === undefined);
  const day = new Date(p.publishAt).toISOString().slice(0, 10);
  const then = all.filter((d) => d.period
    && marketingPeriodHas(d.period, day));
  return Math.max(0, ...(then.length ? then : all)
    .map((d) => d.envelope.version)) || 1;
}

/** The `post` record of a send, made over the host's store. */
export function postedOf(h: ProdHost): (p: SentPost) => Promise<void> {
  return async (p) => {
    const media = p.files.flatMap(fileRef);
    const at = new Date(p.publishAt).toISOString();
    const r = await h.ports.store.create(p.client, "post", {
      id: idOf(p), client: p.client, platform: p.platform,
      kind: media.length > 0 ? "image" : "text",
      builtFrom: [{ artifact: "content-calendar",
        version: await calendarOf(h, p) }], media,
      ...(media.length === 0 ? { words: p.caption } : {}),
      dueAt: at, state: "public", platformPostId: p.postId.slice(0, 200),
      publishedAt: at, platformFields: {} } as never);
    if (!r.ok && r.code !== "exists") {
      throw new Error(`the post record was not kept: ${r.message}`);
    }
  };
}
