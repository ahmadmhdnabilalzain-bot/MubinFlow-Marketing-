// Which talks one order passes. The documents of an order, and how often
// each is made, come from org/lifecycle; which talk a document's step
// runs is listed in talk-orders.json and checked against the code here.
import fs from 'node:fs';
import path from 'node:path';

export function orderBook(root) {
  const text = (f) => (fs.existsSync(path.join(root, f))
    ? fs.readFileSync(path.join(root, f), 'utf8') : '');
  const json = (f) => JSON.parse(text(f));
  const book = json('tools/lib/talk-orders.json');
  const arts = Object.assign({}, ...fs.readdirSync(path.join(root,
    'org/lifecycle')).map((f) => json(`org/lifecycle/${f}`).artifacts));
  const services = json('org/services.json').services;
  const judged = json('org/step-needs.json').review;
  const unsigned = json('org/approvals.json').noApproval;
  const sites = new Map(json('org/talk-channels.json').channels
    .map((r) => [r.id, r.sites]));

  /** The service's documents and all they need, as the lifecycle says. */
  function documents(name) {
    const todo = book.services[name].flatMap((id) =>
      services.find((s) => s.id === id).artifacts);
    const seen = new Set();
    while (todo.length) {
      const a = todo.shift();
      if (seen.has(a) || !arts[a]) continue;
      seen.add(a);
      todo.push(...(arts[a].needs ?? []).map((n) => n.artifact));
    }
    return [...seen];
  }

  /** True where a site of the row, or the judge list, names `art`. */
  const named = (row, art) => (row === 'picture-judge' && art in judged)
    || (sites.get(row) ?? []).some((f) =>
      new RegExp(`['"\`]${art}['"\`]`).test(text(f)));

  /** Row to times passed, and whether the code names every link. */
  function rows({ service, pieces = 1 }) {
    const made = documents(service);
    const times = (a) => book.cadence[arts[a].cadence]
      * (book.perPiece.includes(a) ? pieces : 1);
    const out = new Map();
    const add = (row, art, shown) => {
      const had = out.get(row) ?? { n: 0, shown: true, on: [] };
      if (times(art)) had.on.push(art);
      out.set(row, { n: had.n + times(art), shown: had.shown && shown,
        on: had.on });
    };
    for (const row of book.signOff) {
      made.filter((a) => !unsigned.includes(a)).forEach((a) =>
        add(row, a, true));
    }
    for (const [row, list] of Object.entries(book.links)) {
      if (book.onlyFor[row] && !book.onlyFor[row].includes(service)) continue;
      list.filter((a) => made.includes(a)).forEach((a) =>
        add(row, a, named(row, a)));
    }
    return { made, out };
  }
  return { book, rows };
}
