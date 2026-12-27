// The films of a social order on their way out. One nothing has passed
// stands on the team's page from the day the client is shown it; the
// client's own signed yes on those exact bytes passes it, silence never.
import {
  marketingFilmSeenByClient, marketingUnpassedSent,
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

/** One item for each film shown to the client that nothing has passed;
 * the rest close. */
export async function filmItems(r: Run): Promise<void> {
  const prefix = `${r.client}/film/order/${r.order}/`;
  const keep = new Set<string>();
  for (const x of await r.p.content(r.client, r.order)) {
    const films = filmFiles(x.media);
    if (r.s.sent[x.id] || x.approval?.how === "client-signed-in"
      || films.length === 0) continue;
    const left = await marketingUnpassedSent(r.e.host.ports.store,
      r.client, films.map((f) => f.sha));
    for (const f of films.filter((y) => left.includes(y.sha))) {
      const key = `${prefix}${x.id}/${f.sha}`;
      keep.add(key);
      await filmStands(r.e, key, { client: r.client, piece: x.id,
        // the content order's folder holds the file the team plays
        order: x.contentOrder, film: f,
        due: r.s.planned[x.id]?.publishAt ?? x.publishAt }, r.at);
    }
  }
  await closeFilms(r.e, prefix, keep);
}
