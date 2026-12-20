// The twelve families, once. A family worker never edits this file:
// the folders are listed here and nowhere else.
import type { Family } from '../family';
import { family as typeInMotion } from './type-in-motion';
import { family as joins } from './joins';
import { family as camera } from './camera';
import { family as picture } from './picture';
import { family as finish } from './finish';
import { family as graphics } from './graphics';
import { family as brand } from './brand';
import { family as recipes } from './recipes';
import { family as writeOn } from './write-on';
import { family as pathMorph } from './path-morph';
import { family as dataRace } from './data-race';
import { family as textWarp } from './text-warp';

export const FAMILIES: readonly Family[] = [
  typeInMotion, joins, camera, picture, finish, graphics, brand,
  recipes, writeOn, pathMorph, dataRace, textWarp,
];
