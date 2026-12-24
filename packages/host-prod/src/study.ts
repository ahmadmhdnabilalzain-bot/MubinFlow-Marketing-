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
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  buildRecord, cityById, fixClient, leafById, offReader, type Source,
} from "@payroll/marketing-field-library";
import { marketingDayPeriodKey } from "@payroll/contract";
import { marketingPeriodAt } from "@payroll/marketing/marketing";
import type { JobPorts } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgKeyValue } from "./kv";
import { REPO } from "./model-ask";
import { ordered } from "./ordered";

const fail = (message: string) => ({ ok: false as const,
  code: "failed" as const, message });

/** The period the Monday falls in, as the task's period; with none,
 * the Monday alone. */
const periodOf = async (h: ProdHost, client: string, week: string) =>
  await marketingPeriodAt(h.ports.store, client, week)
    ?? marketingDayPeriodKey(week);

/** What the read says when Google's maps source is off here. */
const GAP = "the places of the field are not read: Google's maps source "
  + "is off on this host, so the record holds no rivals from it";

type PlacesBook = {
  expectLookup(requests: number): void;
  answered(places: readonly unknown[], note: string): boolean;
  bookLookup(o: { job: string; step: string; role: string;
    requests: number }): unknown };

/** The maps source with each lookup said before it goes and, when it
 * was answered, written in the spend ledger. */
const booked = (maps: Source): Source => ({ kind: maps.kind,
  gather: async (leaf, city, today) => {
    const book = await import(pathToFileURL(path.join(REPO,
      "tools/lib/places-book.mjs")).href) as PlacesBook;
    book.expectLookup(1);
    const found = await maps.gather(leaf, city, today);
    if (book.answered(found.places, found.note)) {
      book.bookLookup({ job: `INT-field-${leaf.id}`, step: "field-study",
        role: "marketing-strategist", requests: 1 });
    }
    return found;
  } });

/** The study jobs over a host. `city` is the place the client's field
 * is read in until the client's profile names one. */
export function studyJobs(h: ProdHost, city = "Dubai"):
Pick<JobPorts, "startTrendWatch" | "refreshRivals"> {
  const kv = pgKeyValue(h.db, "field-library", h.time.iso);
  return {
    startTrendWatch: async (client, week) => {
      // a run with no scope stored can only fail, at every try
      const period = await periodOf(h, client, week);
      if (!await ordered(h, client, period)) {
        // not done: the week is asked again, so none is lost
        return { ok: false, code: "not-connected",
          message: `${week}: no scope yet, nothing queued` };
      }
      const r = await h.queue.enqueue({ client, kind: "agent-run",
        key: `trend:${week}`, payload: { task: {
          id: randomUUID(), client, agent: "trend-analyst",
          artifact: "trend-watch", step: "start", builtFrom: [],
          todo: `Make the trend watch for the week of ${week}.`,
          period, key: week, version: 1,
            state: "queued",
          createdAt: h.time.iso() } } });
      return { ok: true, note: r.created ? `queued ${week}`
        : `${week} was queued` };
    },
    refreshRivals: async (client, quarter) => {
      const maps = h.vendors.mapsSource;
      const p = await h.ports.store.get(client, "profile", client);
      if (!p.ok) return { ok: true, note: "gap: no profile is on record, "
        + "so the field is not known yet; nothing was read" };
      const fixed = fixClient({ activities: [p.record.sector],
        place: city });
      const leaf = fixed.leafId ? leafById(fixed.leafId) : undefined;
      const where = fixed.cityId ? cityById(fixed.cityId) : undefined;
      if (!leaf || !where) return fail("the client's kind or city is not "
        + "fixed from its profile");
      const today = h.time.iso().slice(0, 10);
      // with the maps source off the study answers with what it has,
      // and the read names the gap (WL-3); it is never "not connected"
      const built = await buildRecord(leaf, where, {
        sources: maps ? [booked(maps)] : [], reader: offReader, today });
      const rec = maps ? built : { ...built, sourceNotes: [GAP,
        ...built.sourceNotes] };
      await kv.put(`${leaf.id}/${where.id}/${quarter}`,
        JSON.stringify(rec));
      return { ok: true, note: `${leaf.id} in ${where.id}, ${quarter}`
        + (maps ? "" : ` (gap: ${GAP})`) };
    },
  };
}
