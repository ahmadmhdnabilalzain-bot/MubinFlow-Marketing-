// LEDGER 5aw: no paid film or picture is made with a model whose guide
// record is not complete (pending, missing, stale or faulty). Both doors
// into the paid queue ask here before anything is sent (media-gen:
// fal-run.ts and adapter-fal.ts). The refusal names the models of the
// same kind that are ready, so the order can go on with one of them.
import { allowedModels, faults, loadPending, loadRecords }
  from './guide-coverage.mjs';

/** Why a paid make with this model is refused, or null. */
export function guideRefusal(model, { today = new Date(),
  records = loadRecords(), pending = loadPending(),
  models = allowedModels() } = {}) {
  const asked = models.find((m) => m.id === model);
  if (!asked) return null;
  const why = (m) => faults({ today, models: [m], records, pending });
  const found = why(asked);
  if (!found.length) return null;
  const ready = models.filter((m) => m.kind === asked.kind
    && !why(m).length).map((m) => m.id);
  return `${model}: no paid make until its maker's guide record is `
    + `complete (LEDGER 5aw): ${found[0]}. ` + (ready.length
    ? `Make it with ${ready.join(' or ')}.`
    : `No ${asked.kind} model has a complete record yet.`);
}

// A test of something else, with stand-in providers, says so IN CODE;
// no file and no environment variable can (the idiom of pre-make.mjs).
let standIn = false;
export const standInRecords = (on) => { standIn = on; };

/** The door's question. */
export const paidRefusal = (model, o) =>
  standIn ? null : guideRefusal(model, o);
