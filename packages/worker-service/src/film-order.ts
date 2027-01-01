// The films of a social order on their way out. One nothing has passed
// stands on the team's page from the day the client is shown it; the
// client's own signed yes on those exact bytes passes it, silence never,
// and a file our team turned down never goes out.
import { TEAM_QUEUE } from "@payroll/contract";
import {
  marketingFilmRefused, marketingFilmSeenByClient, marketingUnpassedSent,
} from "@payroll/marketing/marketing";
import { closeFilms, filmStands } from "./film-watch-job";
import { filmFiles } from "./schedule-media";
import type { Run } from "./schedule-core";
import type { PostToRelease } from "./schedule-post-release";
import type { JobEnv } from "./jobs";

/** Keeps the client's signed yes as the watch of each film it covers. */
export async function signedFilms(e: JobEnv, x: PostToRelease) {
  if (x.how !== "client-signed-in") return;
  for (const file of x.films) {
    await marketingFilmSeenByClient(e.host.ports.store, x.client,
      { action: `${x.order}/${x.piece}`, piece: `${x.order}-${x.piece}`,
        at: x.at, version: 1, file });
  }
}

/** An item of a film we turned down stands until the piece shows other
 * films and every one of them has passed. */
async function stillTurned(r: Run, prefix: string, left: Map<string,
  string[]>, keep: Set<string>) {
  for (const { key } of await r.e.records.list(TEAM_QUEUE, prefix)) {
    const [piece, sha] = key.slice(prefix.length).split("/") as
      [string, string];
    const now = left.get(piece);
    if (await marketingFilmRefused(r.e.host.ports.store, r.client, sha)
      && (now === undefined || now.length > 0)) keep.add(key);
  }
}

/** One item for each film of ours shown to the client that nothing has
 * passed; the rest close. */
export async function filmItems(r: Run): Promise<void> {
  const prefix = `${r.client}/film/order/${r.order}/`;
  const keep = new Set<string>();
  const unpassed = new Map<string, string[]>();
  const store = r.e.host.ports.store;
  for (const x of await r.p.content(r.client, r.order)) {
    const films = filmFiles(x.media, x.theirs);
    // the client's yes passes a film; our refusal still outranks it
    const left = films.length === 0 ? [] : await marketingUnpassedSent(store,
      r.client, films.map((f) => f.sha),
      x.approval?.how === "client-signed-in");
    unpassed.set(x.id, left);
    if (r.s.sent[x.id]) continue;
    // the content order's own item for the film is the one
    if (left.length > 0 && (await r.e.records.list(TEAM_QUEUE,
      `${r.client}/film/order/${x.contentOrder}/${x.id}/`)).length > 0) {
      continue;
    }
    for (const f of films.filter((y) => left.includes(y.sha))) {
      const key = `${prefix}${x.id}/${f.sha}`;
      keep.add(key);
      await filmStands(r.e, key, { client: r.client, piece: x.id,
        order: x.contentOrder, film: f,
        due: r.s.planned[x.id]?.publishAt ?? x.publishAt }, r.at);
    }
  }
  await stillTurned(r, prefix, unpassed, keep);
  await closeFilms(r.e, prefix, keep);
}
