/** A stand-in is never announced to a client (six-orders holds that).
 * A walk that reads what the client is told needs made work, so here
 * the stand-in makers play the real ones: their concepts are filed
 * without the stand-in mark. */
import { logoWorkOf, type standInMakers } from
  "../../packages/worker-service/src";
import type { ServiceRecords } from "../../packages/worker-service/src";

type Makers = ReturnType<typeof standInMakers>;

export function asMade(records: ServiceRecords, makers: Makers): Makers {
  return { ...makers, async routes(c, o, set) {
    const r = await makers.routes(c, o, set);
    const w = await logoWorkOf(records, c, o);
    await records.put("logo-work", `${c}/${o}`, { ...w,
      sets: w.sets.map((s) => ({ ...s, concepts: s.concepts.map(
        ({ standIn: _mark, ...concept }) => concept) })) });
    return r;
  } };
}
