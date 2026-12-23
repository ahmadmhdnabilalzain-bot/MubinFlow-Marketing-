// The picture models a refused picture is tried with, in turn: the ones
// the craft table names (org/craft-handover.json), its default first,
// then the rest of the owner's allow-list (org/gen-models.json).
import fs from 'node:fs';
import { craftMap } from './craft-handover.mjs';

const allowed = () => JSON.parse(fs.readFileSync(new URL(
  '../../org/gen-models.json', import.meta.url), 'utf8')).picture
  .map((m) => m.id);
const craft = craftMap();
/** The one the picture makers render with unless another is named. */
export const FIRST_MODEL = craft.defaultModel.picture;
export const PICTURE_MODELS = [...new Set([FIRST_MODEL,
  craft.pictureModels.people.model,
  ...Object.values(craft.pictureModels).map((r) => r.model),
  ...allowed()])];
/** The models to try after `used` was refused twice. */
export const otherModels = (used = FIRST_MODEL) =>
  PICTURE_MODELS.filter((m) => m !== used);
