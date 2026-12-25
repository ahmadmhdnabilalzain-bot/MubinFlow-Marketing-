// The film watcher's report on a film of an ad (LEDGER 4or, 4ox), for
// the signer. A client's film report is kept in the order's own records,
// never in the repository's org/motion-notes. Nothing is watched while
// the owner's hold stands (org/gen-loop.json filmWatch).
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { adsYoutubeId } from "@payroll/contract";
import type { AdsFilm, AdsReport, JobEnv }
  from "@payroll/marketing-worker-service";

export const ADS_FILM_REPORTS = "ads-film-report";
const TRIES = 3;

export type FilmWatch = {
  /** Why no film may be watched now, or null. */
  held: () => Promise<string | null>;
  /** The watcher's report on these bytes. */
  watch: (name: string, bytes: Uint8Array) => Promise<unknown>;
};

const hashOf = (bytes: Uint8Array) => createHash("sha256").update(bytes)
  .digest("hex");

type Deps = { records: JobEnv["records"]; watch: FilmWatch;
  bytes: (client: string, ref: string) => Promise<Uint8Array> };

/** The words of a kept note, as a judge is given them. */
async function textOf(note: unknown): Promise<string> {
  const file = path.resolve(import.meta.dirname, "../../..",
    "tools/lib/motion-notes.mjs");
  const m = await import(pathToFileURL(file).href) as {
    judgeText: (name: string, note: unknown) => string };
  return m.judgeText("the ad's film", note);
}

/** A film behind a link: by the made film's hash, else by the video id
 * and the day it was read, the newest day first. */
async function linked(d: Deps, at: string, link: string, hash?: string):
  Promise<AdsReport> {
  const id = adsYoutubeId(link);
  const days = hash ? [] : (await d.records.list<unknown>(ADS_FILM_REPORTS))
    .filter((x) => x.key.startsWith(`${at}/yt/${id}/`))
    .sort((a, b) => b.key.localeCompare(a.key));
  const note = hash ? await d.records.get(ADS_FILM_REPORTS, `${at}/${hash}`)
    : days[0]?.value;
  if (note) return { text: await textOf(note) };
  return { waits: "the film behind the link has not been watched: no "
    + "report for it is on the order" };
}

async function filed(d: Deps, at: string, client: string, ref: string):
  Promise<AdsReport> {
  const bytes = await d.bytes(client, ref);
  const key = `${at}/${hashOf(bytes)}`;
  const kept = await d.records.get(ADS_FILM_REPORTS, key);
  if (kept) return { note: kept, bytes };
  const held = await d.watch.held();
  if (held) return { waits: held };
  const tries = await d.records.get<number>(ADS_FILM_REPORTS,
    `${key}/tries`) ?? 0;
  if (tries >= TRIES) {
    return { waits: `the film watcher failed ${TRIES} times on this film` };
  }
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
  film: AdsFilm): Promise<AdsReport> => "link" in film
  ? linked(d, `${client}/${order}`, film.link, film.hash)
  : filed(d, `${client}/${order}`, client, film.file);
