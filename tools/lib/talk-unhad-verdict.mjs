// What the planted runs of one row say where a side never confirms.
import { MADE_ON_LATE_YES } from './talk-exceptions.mjs';

/** Calls run 2 made that were bought before: a listed row's one ruled
 * first make is none. */
export const madeAgain = (run) => (run.id in MADE_ON_LATE_YES
  && run.ruledMade === 1 ? run.remade - 1 : run.remade);

/** Why the row fails; '' where its step held for the missing confirmation.
 * `both`: the same ruling confirmed by both; `one`: a side withholding;
 * `always`: a row listed as one that no ruling lets through. */
export function unhadFault(both, one, { never, once } = {}) {
  if (one.looped) return `never ends: stopped at ${one.calls} calls`;
  if (!one.refused) return `the side was never asked: ${one.error ?? ''}`;
  if (one.step === undefined) return 'the probe cannot say what the step did';
  if (one.step === '') return 'went on';
  return firstFault(both, one, never) || (once ? '' : rerunFault(one));
}

function firstFault(both, one, always) {
  if (always) {
    return both.step ? '' : 'listed as never going on, but it went on';
  }
  // held where both confirmed too: only its words can say it is for this
  return both.step === '' || /answered, not confirmed/.test(one.step) ? ''
    : `held, but not shown to be for this: ${one.step}`;
}

/** The same command once more, nothing answered in between. */
function rerunFault(one) {
  if (one.again === undefined) return 'the probe cannot run it again';
  if (one.again === '') return 'went on when run again';
  return one.remade ? `made again when run again: ${one.remade} calls` : '';
}

/** Why the rows found are not the ones the road says it leaves. */
function rowsFault(found, want) {
  const said = () => found.map((r) => `${r.matter}${r.talk ? ' (talk)'
    : ''}: ${r.why}`).join(' | ') || 'no row';
  if (found.length !== want.length) {
    return `rows: ${found.length}, should be ${want.length}: ${said()}`;
  }
  const miss = want.find((w) => !found.some((r) => r.matter === w.matter
    && r.talk === w.talk && new RegExp(w.says).test(r.why)));
  return miss ? `no row as told for ${miss.matter}: ${said()}` : '';
}

/** The fault of a row that must stay held after the yes (talk-probes
 * held-end.mjs): the words, the rows, who was asked, nothing made; and
 * what closes it must close it. */
export function heldFault({ again, told, end }, side) {
  const { truth } = end;
  if (again === '') return 'went on, though it must stay held';
  if (!new RegExp(truth.words).test(again)) return `held for else: ${again}`;
  const rows = rowsFault(end.rows, truth.rows);
  if (rows) return rows;
  if (told > 1) return `told ${told} times of one held matter`;
  // the side asked first was had where the second was the one missing
  const asks = truth.asks[side - 1];
  if (end.asks !== asks) return `asked ${end.asks} times, should be ${asks}`;
  if (end.open !== truth.open) return `${end.open} talks open`;
  if (end.remade) return `made while held: ${end.remade} calls`;
  if (end.closed !== '') return `what closes it does not: ${end.closed}`;
  return end.closedRows.length
    ? `row open after the close: ${end.closedRows.join(', ')}` : '';
}

/** The fault of a road whose own row the release, or the clock, takes:
 * it goes on, has named exactly that row, and made only what it ordered. */
function goneOnFault(run) {
  const { own, remade } = run.end.truth;
  if (run.again !== '') return `still held: ${run.again}`;
  if (run.third || run.open?.length) {
    return `not ended: ${run.third || run.open.join(', ')}`;
  }
  const named = [...new Set(run.misnamed ?? [])].sort().join(', ');
  if (named !== own.join(', ')) return `released the row of: ${named || '-'}`;
  if (run.told > 1) return `told ${run.told} times of one held matter`;
  if (run.left?.length) return `held row still open: ${run.left.join(', ')}`;
  return run.remade === remade ? ''
    : `made ${run.remade} calls, the release orders ${remade}`;
}

/** The fault of a row whose missing yes then comes: the run had stopped
 * as it was asked (`stop`), or the held talk was released (`late`). ''
 * where the same command goes on and makes nothing. */
export function yesFault(run, mode) {
  if (run.looped) return `never ends: stopped at ${run.calls} calls`;
  if (!run.refused) return `the side was never asked: ${run.error ?? ''}`;
  if (run.step === '') return 'went on though the yes never came';
  if (run.again === undefined) return 'the probe cannot run it again';
  if (mode.startsWith('late') && !run.released) {
    return 'no held talk on file to release';
  }
  if (run.end) {
    return run.end.truth.goes ? goneOnFault(run)
      : heldFault(run, Number(mode.at(-1)));
  }
  if (run.misnamed?.length) {
    return `a held row names no held talk: ${run.misnamed.join(', ')}`;
  }
  if (run.again !== '') return `still held: ${run.again}`;
  if (run.told > 1) return `told ${run.told} times of one held matter`;
  if (run.left?.length) return `held row still open: ${run.left.join(', ')}`;
  const paid = madeAgain(run);
  return paid ? `made on the late yes: ${paid} calls` : '';
}
