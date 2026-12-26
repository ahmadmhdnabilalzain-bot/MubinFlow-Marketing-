// What the seats of a tools talk are told when they confirm, rule or
// have a ruling: their own pack, then the form of the answer.
import { buildSystem } from '../media-review.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';

export { TALK_FORM };

/** The seat's own instructions for one move of a talk. */
export const talkSystem = (role, move) =>
  `${buildSystem(role).text}\n\n${TALK_FORM[move]}`;
