// The pass rules of the readers' rigs. A silent part is back after some
// days, and then the order delivers, nobody acting or not; nothing is
// sent to the seller twice.
export const RIGS = {
  media: { script: 'media.sh', runs: [['1'], ['2'], ['3']], cases: 12 },
  social: { script: 'social.sh', runs: [[]], cases: 18 },
  website: { script: 'website.sh', runs: [[]], cases: 12 },
};

const END = /^END case=(\S+) close=(\S+) delivered=(\d+)(?: sends=(\d+))?/gm;

/** One row a run of the forty days: delivered, and no send over the
 * clean run's count (a lost answer is asked once more). */
function forty(text) {
  const runs = [...text.matchAll(END)].map(([, c, m, day, sends]) =>
    ({ c, m, day: +day, sends: sends === undefined ? undefined : +sends }));
  const clean = runs.find((r) => r.c === 'clean' && r.m === 'none')?.sends;
  return runs.map((r) => {
    const over = r.sends !== undefined && r.sends > (clean ?? -1)
      + (r.c === 'lost' ? 1 : 0);
    return [r.day > 0 && !over, `${r.c}, ${r.m}: delivered day ${r.day}`
      + (r.sends === undefined ? '' : `, ${r.sends} sends`)];
  });
}

/** One report of a seed, as its numbers. */
const blockOf = (b) => ({
  title: b.split('\n')[0],
  sends: +(/^sends (\d+)/m.exec(b)?.[1] ?? -1),
  over: +(/ over1 (\d+)/.exec(b)?.[1] ?? -1),
  // approved ones only: a held piece is listed too
  pieces: (b.match(/delivered piece \S+ \S+ approved/g) ?? []).length,
  rows: +(/^open rows: (\d+)/m.exec(b)?.[1] ?? -1),
  went: WENT.exec(b)?.slice(1).map(Number),
});

const WENT = new RegExp('^went on: (\\d+) held rows; seller shows (\\d+) '
  + 'unfiled; rows say (\\d+) lost, seller has (\\d+)', 'm');

/** The reports of one seed, held to its straight run. A case held on
 * lost pictures passes only if one row held it and one go-on finished it,
 * sending once more exactly what the seller's own log shows was bought and
 * never filed, and if the row said "lost" only of what that log has. */
function seed(text) {
  const blocks = text.split(/^== /m).slice(1).map(blockOf);
  const [first] = blocks;
  return blocks.map((b) => {
    const rows = /first submit/.test(b.title) ? 1 : 0;
    const [held, unfiled, said, seen] = b.went ?? [1, 0, 0, 0];
    const ok = held === 1 && said === seen && b.over === unfiled
      && b.sends === first.sends + unfiled
      && b.pieces > 0 && b.pieces === first.pieces
      && b.rows >= 0 && b.rows <= rows;
    return [ok, `${b.title}: ${b.sends} sends, ${b.over} twice, `
      + `${b.pieces} pieces, ${b.rows} open rows`
      + (b.went ? `; ${held} row held it, seller ${unfiled} unfiled, row `
        + `said ${said} lost of ${seen}, one go-on` : '')];
  });
}

/** `[passed, what]` of every case in the outputs of rig `name`. */
export const judged = (name, outputs) =>
  outputs.flatMap(name === 'media' ? seed : forty);
