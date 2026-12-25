// A ruling is done before the work goes on: where a talk ended in one,
// the maker makes again under it, told what the manager above decided.
import { ruledText } from './talk-state.mjs';

export async function followRuling(talk, redo) {
  // "it stands" reworks nothing
  if (ruledText(talk) && talk.state === 'confirmed' && talk.stands !== true) {
    await redo(ruledText(talk));
  }
  return talk;
}
