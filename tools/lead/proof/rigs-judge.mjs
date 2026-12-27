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

/** The four reports of one seed, held to its straight run. A case held
 * on lost pictures passes only if one row held it and one go-on finished
 * it, buying exactly those pictures once more. */
function seed(text) {
  const blocks = text.split(/^== /m).slice(1).map((b) => ({
    title: b.split('\n')[0],
    sends: +(/^sends (\d+)/m.exec(b)?.[1] ?? -1),
    over: +(/ over1 (\d+)/.exec(b)?.[1] ?? -1),
    // approved ones only: a held piece is listed too
    pieces: (b.match(/delivered piece \S+ \S+ approved/g) ?? []).length,
    rows: +(/^open rows: (\d+)/m.exec(b)?.[1] ?? -1),
    went: /^went on: (\d+) held rows, (\d+) lost/m.exec(b),
  }));
  const [first] = blocks;
  return blocks.map((b) => {
    const rows = /first submit/.test(b.title) ? 1 : 0;
    const [held, lost] = b.went ? [+b.went[1], +b.went[2]] : [1, 0];
    // a send counted lost may never have reached the seller: then nothing
    // is sent twice; where it did, that one place is sent once more
    const ok = held === 1 && b.over <= lost
      && b.sends === first.sends + b.over
      && b.pieces > 0 && b.pieces === first.pieces
      && b.rows >= 0 && b.rows <= rows;
    return [ok, `${b.title}: ${b.sends} sends, ${b.over} twice, `
      + `${b.pieces} pieces, ${b.rows} open rows`
      + (b.went ? `; ${held} row held it, ${lost} lost, one go-on` : '')];
  });
}

/** `[passed, what]` of every case in the outputs of rig `name`. */
export const judged = (name, outputs) =>
  outputs.flatMap(name === 'media' ? seed : forty);
