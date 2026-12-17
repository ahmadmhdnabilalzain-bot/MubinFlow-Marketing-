// The two jobs by the clock that studied nothing until now. The weekly
// trend watch is one agent run (the trend analyst on the document
// `trend-watch`), put in the queue once for the week. The rivals' study
// reads the client's field in its city through the field library on
// Google's maps source (when Google is on and its key is stored) and
// keeps the record in the database for a quarter; the rivals' own
// accounts are read through the public figures route where a record
// names a handle (the library's places carry none yet, so nothing is
// guessed).
import { randomUUID } from "node:crypto";
import {
  buildRecord, cityById, fixClient, leafById, offReader,
} from "@payroll/marketing-field-library";
import { marketingDayPeriodKey } from "@payroll/contract";
import { marketingPeriodAt } from "@payroll/marketing/marketing";
import type { JobPorts } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgKeyValue } from "./kv";

const not = (message: string) => ({ ok: false as const,
  code: "not-connected" as const, message });
const fail = (message: string) => ({ ok: false as const,
  code: "failed" as const, message });

/** The period the Monday falls in, as the task's period; with none,
 * the Monday alone. */
const periodOf = async (h: ProdHost, client: string, week: string) =>
  await marketingPeriodAt(h.ports.store, client, week)
    ?? marketingDayPeriodKey(week);

/** The study jobs over a host. `city` is the place the client's field
 * is read in until the client's profile names one. */
export function studyJobs(h: ProdHost, city = "Dubai"):
Pick<JobPorts, "startTrendWatch" | "refreshRivals"> {
  const kv = pgKeyValue(h.db, "field-library", h.time.iso);
  return {
    startTrendWatch: async (client, week) => {
      const r = await h.queue.enqueue({ client, kind: "agent-run",
        key: `trend:${week}`, payload: { task: {
          id: randomUUID(), client, agent: "trend-analyst",
          artifact: "trend-watch", step: "start", builtFrom: [],
          todo: `Make the trend watch for the week of ${week}.`,
          period: await periodOf(h, client, week), key: week, version: 1,
            state: "queued",
          createdAt: h.time.iso() } } });
      return { ok: true, note: r.created ? `queued ${week}`
        : `${week} was queued` };
    },
    refreshRivals: async (client, quarter) => {
      const maps = h.vendors.mapsSource;
      if (!maps) return not("vendor:google is not connected: the maps "
        + "source needs its key");
      const p = await h.ports.store.get(client, "profile", client);
      if (!p.ok) return not("no profile: the field is not known yet");
      const fixed = fixClient({ activities: [p.record.sector],
        place: city });
      const leaf = fixed.leafId ? leafById(fixed.leafId) : undefined;
      const where = fixed.cityId ? cityById(fixed.cityId) : undefined;
      if (!leaf || !where) return fail("the client's kind or city is not "
        + "fixed from its profile");
      const today = h.time.iso().slice(0, 10);
      const rec = await buildRecord(leaf, where, { sources: [maps],
        reader: offReader, today });
      await kv.put(`${leaf.id}/${where.id}/${quarter}`,
        JSON.stringify(rec));
      return { ok: true, note: `${leaf.id} in ${where.id}, ${quarter}` };
    },
  };
}
