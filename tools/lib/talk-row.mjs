// The one door a held talk files its row through (LEDGER 5dp): exactly one
// row a talk, naming it and who owes the answer. A talk filed in no job
// tells nobody, which is refused aloud.
import { placeOf } from './talk-home.mjs';
import { noteTalk } from './talk-unfinished.mjs';

export function talkRow(talk) {
  const at = placeOf(talk);
  if (!at) {
    throw new Error(`talk ${talk.id} is held and tells nobody: it is filed `
      + 'in no job, so its road must name one (talk-home atHome)');
  }
  noteTalk(talk, at, talk.id);
}
