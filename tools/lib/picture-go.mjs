// The owner's go for paid pictures on one order (LEDGER 5bj): kept in
// the order's spend rule as `spend.pictures = { model, order }`, and
// held by the one paid gateway. It covers that picture model and that
// order: no film, no other picture or 3D model, no other order. What an
// agent thinks or says (Claude, voice) is not what the go is about.
import fs from 'node:fs';
import { kindOf } from './usage-kind.mjs';

const pictureModels = () => JSON.parse(fs.readFileSync(new URL(
  '../../org/gen-models.json', import.meta.url), 'utf8')).picture;

/** The names one allowed picture model answers to; [] when unknown. */
export const modelNames = (id) => pictureModels()
  .find((m) => m.id === id)?.names ?? [];

/** Whether the request makes a picture, a film or a 3D model. */
const makes = (provider, model) => {
  const kind = kindOf({ provider, model });
  return kind === 'pictures' || kind === 'video'
    || (['fal', 'higgsfield'].includes(provider) && kind === 'other');
};

/** Why a paid call is outside the order's picture go; null when it
 * stands, or when the order holds no such go. `order`: the call's. */
export function goReason(go, { job, order, provider, model }) {
  if (!go || !makes(provider, model)) return null;
  const at = `job ${job}: the order's picture go (${go.model}, order ${
    go.order})`;
  if (order !== go.order) {
    return `${at} does not cover order ${order ?? '(not named)'}`;
  }
  if (provider === 'fal' && modelNames(go.model).includes(model)) {
    return null;
  }
  return `${at} does not cover ${model} of ${provider}: ${
    kindOf({ provider, model }) === 'video' ? 'no film' : 'no other model'}`;
}
