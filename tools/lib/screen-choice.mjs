// Which screens a site's picture shows. The creative director looks at
// every screen on file and picks the views from which a stranger would
// say what the product does; a second agent, shown only those pictures,
// says it; a third holds the words to the product's record. A wrong or
// vague reading sends the choice back. No code judges a screen by a word.
export const ROUNDS = 2;
export const SEATS = { choose: 'creative-director',
  read: 'quality-reviewer', check: 'marketing-strategist' };

const list = (v) => (Array.isArray(v) ? v : []);
const json = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]); } catch {
    return {};
  }
};

const chooseTask = (p, back) => `Look at every screen of ${p.name}. It `
  + `${p.does}. Choose one view, or up to three shown in turn, from which `
  + 'a stranger would say what the system does: each whole or nearly '
  + 'whole, with real work in it.'
  + (back ? ` The last choice failed: ${back}. Choose again.` : '')
  + ' Answer JSON only: {"views":["<screen id>"],"why":"..."}';
const READ = 'You have never seen this software. From these pictures '
  + 'alone, say what the system does and for whom. Answer JSON only: '
  + '{"says":"..."}';
const checkTask = (p, says) => `The product ${p.does}. A stranger shown `
  + `its screens said: "${says}". Is that right, wrong or vague? Answer `
  + 'JSON only: {"verdict":"right|wrong|vague","why":"..."}';

/** One choice and its blind reading. */
async function round(p, ask, back) {
  const all = p.screens.map((s) => ({ name: `${s.id}.${s.ext ?? 'png'}`,
    bytes: s.bytes }));
  const answer = (await ask({ seat: 'choose', task: chooseTask(p, back),
    files: all })).text;
  const got = json(answer);
  // a screen named by its file name is that screen
  const views = list(got.views).map((v) => String(v)
    .replace(/\.(png|webp|jpe?g)$/i, '')).filter((id) => p.screens
    .some((s) => s.id === id)).slice(0, 3);
  if (!views.length) return { views, answer, why: got.why, verdict: 'wrong',
    says: '', reason: 'no screen on file was chosen' };
  const shown = views.map((id, n) => {
    const s = p.screens.find((x) => x.id === id);
    return { name: `view-${n + 1}.${s.ext ?? 'png'}`, bytes: s.bytes };
  });
  const { says = '' } = json((await ask({ seat: 'read', task: READ,
    files: shown })).text);
  const check = json((await ask({ seat: 'check', task: checkTask(p, says),
    files: [] })).text);
  return { views, answer, why: got.why, says,
    verdict: says ? check.verdict ?? 'vague' : 'vague', reason: check.why };
}

/** `p`: { name, does, screens: [{ id, bytes }] }; `ask({ seat, task,
 * files })`. The record: { product, views, rounds }; no views when no
 * stranger got it. */
export async function chooseViews(p, { ask }) {
  const rounds = [];
  while (rounds.length < ROUNDS && rounds.at(-1)?.verdict !== 'right') {
    const last = rounds.at(-1);
    rounds.push(await round(p, ask, last && `a stranger said "${last.says}" `
      + `(${last.reason})`));
  }
  const ok = rounds.at(-1).verdict === 'right';
  return { product: p.name, views: ok ? rounds.at(-1).views : [], rounds };
}

/** Why the filed choices do not stand for these products. */
export function choiceProblems(records, products) {
  return products.flatMap((name) => {
    const r = list(records).find((x) => x.product === name);
    if (!r) return [`${name}: no screen choice on record`];
    const last = list(r.rounds).at(-1);
    return r.views?.length && last?.says && last.verdict === 'right' ? []
      : [`${name}: no stranger has said what it does from its screens`];
  });
}
