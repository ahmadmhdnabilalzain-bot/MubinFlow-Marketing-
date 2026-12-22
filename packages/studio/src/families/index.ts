// The families, once. A family worker never edits this file:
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
import { family as stylise } from './stylise';
import { family as geo } from './geo';
import { family as particles } from './particles';
import { family as joinsFx } from './joins-fx';
import { family as puppet } from './puppet';
import { family as physics2d } from './physics2d';
import { family as diagram } from './diagram';
import { family as trackPin } from './track-pin';
import { family as made } from './made';
import { family as story } from './story';
import { family as art } from './art';

export const FAMILIES: readonly Family[] = [
  typeInMotion, joins, camera, picture, finish, graphics, brand,
  recipes, writeOn, pathMorph, dataRace, textWarp,
  stylise, geo, particles, joinsFx, puppet, physics2d, diagram,
  trackPin, made, story, art,
];
