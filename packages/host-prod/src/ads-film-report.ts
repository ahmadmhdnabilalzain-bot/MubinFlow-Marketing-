// The film watcher's report on a film of an ad (LEDGER 4or, 4ox), for
// the signer. A client's film report is kept in the order's own records,
// never in the repository's org/motion-notes. Nothing is watched while
// the owner's hold stands (org/gen-loop.json filmWatch).
import { createHash } from "node:crypto";
import type { AdsFilm, AdsReport, JobEnv }
  from "@payroll/marketing-worker-service";

export const ADS_FILM_REPORTS = "ads-film-report";
const TRIES = 3;

export type FilmWatch = {
  /** Why no film may be watched now, or null. `claimed`: the client
   * films already asked for (5au counts them; 0 for one of them). */
  held: (claimed: number) => Promise<string | null>;
  /** The watcher's report on these bytes. */
  watch: (name: string, bytes: Uint8Array) => Promise<unknown>;
};

const hashOf = (bytes: Uint8Array) => createHash("sha256").update(bytes)
  .digest("hex");

type Deps = { records: JobEnv["records"]; watch: FilmWatch;
  bytes: (client: string, ref: string) => Promise<Uint8Array> };

/** The client films asked for so far: kept on their orders, never in
 * the repository. */
async function claimedFilms(d: Deps) {
  const all = await d.records.list<unknown>(ADS_FILM_REPORTS);
  return all.filter((x) => x.key.endsWith("/claimed")).map((x) => x.key);
}

async function filed(d: Deps, at: string, client: string, ref: string):
  Promise<AdsReport> {
  const bytes = await d.bytes(client, ref);
  const key = `${at}/${hashOf(bytes)}`;
  const kept = await d.records.get(ADS_FILM_REPORTS, key);
  if (kept) return { note: kept, bytes };
  const claims = await claimedFilms(d);
  const mine = claims.includes(`${key}/claimed`);
  const held = await d.watch.held(mine ? 0 : claims.length);
  if (held) return { waits: held };
  const tries = await d.records.get<number>(ADS_FILM_REPORTS,
    `${key}/tries`) ?? 0;
  if (tries >= TRIES) {
    return { waits: `the film watcher failed ${TRIES} times on this film` };
  }
  // written down before it is paid (5au)
  if (!mine) await d.records.put(ADS_FILM_REPORTS, `${key}/claimed`, true);
  try {
    const note = await d.watch.watch(ref.split("/").at(-1)!, bytes);
    await d.records.put(ADS_FILM_REPORTS, key, note);
    return { note, bytes };
  } catch (e) {
    // a hold of the watcher's own (5au) is a wait, not a failed try
    if ((e as Error).constructor.name === "FilmWatchHeld") {
      return { waits: (e as Error).message };
    }
    await d.records.put(ADS_FILM_REPORTS, `${key}/tries`, tries + 1);
    return { waits: `the film watcher gave no report: ${
      (e as Error).message.slice(0, 120)}` };
  }
}

export const filmReports = (d: Deps) => (client: string, order: string,
  film: AdsFilm): Promise<AdsReport> =>
  filed(d, `${client}/${order}`, client, film.file);
