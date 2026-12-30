// The judge walk's probes of the readers that once cut a verdict out of the
// reply from its first brace to its last (judge-walk-testkit.mjs).
import { CONTENT, pointsOf } from './lib/talk-content.mjs';

const lib = (name) => import(`./lib/${name}.mjs`);
const say = JSON.stringify;
const thrown = (read) => async (text) => {
  try { return await read(text); } catch { return false; }
};

// one kind of talk message that holds no list
const KIND = Object.keys(CONTENT.kinds).find((k) => !CONTENT.kinds[k].each
  && pointsOf(k).every((p) => !p.as));
const PAGE = say({ summary: 'A bakery.', facts: ['bread'] });

export const CUT_READ = {
  // the one reader many steps take a seat's verdict through
  'gen-loop-record:jsonOf': thrown(async (t) =>
    typeof (await lib('gen-loop-record')).jsonOf(t, 'the answer')
      .judged === 'string'),
  'action-gaps': thrown(async (t) =>
    (await lib('action-gaps')).yesNo(t) !== undefined),
  'concept-bench': thrown(async (t) =>
    Boolean((await lib('concept-bench')).parseScores(t, ['A']))),
  'door-ab-run': thrown(async (t) =>
    Boolean((await lib('door-ab-run')).readJudge(t, 'x'))),
  'loop-record': async (t) =>
    (await lib('loop-record')).followedOf(t).length > 0,
  'talk-content': async (t) =>
    (await lib('talk-content')).holes(KIND, t).length === 0,
  // the account manager's take of the page
  'read-back-talk': thrown(async (t) => {
    const ask = async (q) => ({ text: q.system === 'PAGE' ? PAGE : t });
    const got = await (await lib('read-back-talk')).pageTalk({ key: 'k',
      seat: 'copywriter', system: 'PAGE', task: 'brief', actions: [],
      faults: () => [] }, { ask }, {});
    return got.talks?.[0]?.state === 'confirmed';
  }),
};

export const CUT_GOOD = {
  'gen-loop-record:jsonOf': say({ judged: 'It holds.' }),
  'action-gaps': 'YES',
  'concept-bench': say({ A: { idea: 8, suite: 8, distinct: 8,
    premium: 8 } }),
  'door-ab-run': say({ stronger: 1, faults: {} }),
  'loop-record': say({ followed: ['Show the product.'] }),
  'talk-content': say(Object.fromEntries(pointsOf(KIND)
    .map((p) => [p.id, 'The hero photo is small on a phone.']))),
  'read-back-talk': say({ settled: true, words: 'I take it.' }),
};
