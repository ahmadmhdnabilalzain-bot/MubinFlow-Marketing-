// A ruling is done before the work goes on: where a talk ended in one,
// the maker makes again under it, told what the manager above decided.
export async function followRuling(talk, redo) {
  const ruling = talk.turns.findLast((x) => x.kind === 'ruling');
  if (ruling && talk.state === 'confirmed') await redo(ruling.text);
  return talk;
}
