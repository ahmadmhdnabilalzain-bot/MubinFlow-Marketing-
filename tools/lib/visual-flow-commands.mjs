// The commands of tools/visual-flow.mjs, one entry each. `flow` is what
// the tool hands them: read, write (stamped), needsOf, agents, root,
// refusals, step and build. Delivery commands and init stay in the tool.
import { CLIENT_TALK } from './visual-flow-args.mjs';
import { nextStep } from './brand-source.mjs';
import { deliveryCommand } from './delivery-dispatch.mjs';
import { holdProblems } from './order-holds.mjs';
import { readText } from './read-text.mjs';
import { profileRefusals } from './order-profile.mjs';
import { refuse } from './make-util.mjs';

/** A command's module is loaded when the command is run: the owner's
 * signing waits for what signing needs and nothing else (the whole tool
 * takes seconds to load). */
const from = (file, name) => async (...args) =>
  (await import(file))[name](...args);

const approveCommand = from('./approve-command.mjs', 'approveCommand');
const buildMatchCommand = from('./build-match-command.mjs',
  'buildMatchCommand');
const barCompareCommand = from('./sector-bar-command.mjs',
  'barCompareCommand');
const cardsPreviewCommand = from('./card-preview-command.mjs',
  'cardsPreviewCommand');
const cardsCommand = from('./cards-command.mjs', 'cardsCommand');
const copyPagesCommand = from('./copy-pages-command.mjs',
  'copyPagesCommand');
const screenChoiceCommand = from('./screen-choice-command.mjs',
  'screenChoiceCommand');
const pagePlanCommand = from('./page-plan-command.mjs', 'pagePlanCommand');
const pageYesCommand = from('./page-plan-command.mjs', 'pageYesCommand');
const pageMakeCommand = from('./page-plan-command.mjs', 'pageMakeCommand');
const cardsExpandCommand = from('./cards-expand-command.mjs',
  'cardsExpandCommand');
const clientCommand = from('./client-flow-commands.mjs', 'clientCommand');
const floorCommand = from('./floor-cli.mjs', 'floorCommand');
const ownerAnswerCommand = from('./owner-answer-command.mjs',
  'ownerAnswerCommand');
const ownerPickCommand = from('./owner-pick.mjs', 'ownerPickCommand');
const spendCommand = from('./spend-rule.mjs', 'spendCommand');
const standInCommand = from('./stand-in-command.mjs', 'standInCommand');
const visualFloorCommand = from('./visual-floor-cli.mjs',
  'visualFloorCommand');
const amendCommand = from('./visual-flow-amend.mjs', 'amendCommand');
const councilCommand = from('./visual-flow-council.mjs', 'councilCommand');
const newConceptsCommand = from('./visual-flow-new-concepts.mjs',
  'newConceptsCommand');
const floorReady = from('./visual-flow-council.mjs', 'floorReady');
const legalCommand = from('./visual-flow-legal.mjs', 'legalCommand');
const makeDispatch = from('./visual-flow-make.mjs', 'makeDispatch');
const askSenior = from('./second-read.mjs', 'askSenior');
const signoffCommand = from('./make-signoff.mjs', 'signoffCommand');
const materialCommand = from('./visual-flow-material.mjs',
  'materialCommand');
const logo = from('./visual-flow-moves.mjs', 'logo');
const motion = from('./visual-flow-moves.mjs', 'motion');
const pick = from('./visual-flow-moves.mjs', 'pick');
const screensCommand = from('./visual-flow-screens.mjs', 'screensCommand');
const send = from('./visual-flow-send.mjs', 'send');
const syncFiledScreens = from('./filed-screens.mjs', 'syncFiledScreens');
/** The commands that read the order's screens. */
const READS_SCREENS = new Set(['cards', 'cards-preview', 'cards-expand',
  'build', 'next']);

const io = ({ read, write }) => ({ read, write });

/** `make` and `signoff`: the agents make or a seat signs a document. */
const make = (c) => {
  const { read, write, needsOf, agents, root, refusals } = c.flow;
  const deps = { read, write, needsOf, agents, root, refusals,
    secondRead: (ask) => askSenior(ask) };
  return c.cmd === 'signoff'
    ? signoffCommand(c.file, c.rec, c.opts, deps)
    : makeDispatch(c.cmd, c.file, c.rec, c.opts, deps);
};

async function council({ file, opts, flow }) {
  const held = holdProblems(flow.read(file), 'council-record');
  if (held.length > 0) {
    for (const h of held) console.log(`REFUSED ${h}`);
    process.exitCode = 1;
    return;
  }
  const { read, write, needsOf, refusals } = flow;
  await councilCommand(file, opts, { read, write, needsOf, refusals });
}

async function next({ file, flow }) {
  const o = flow.read(file);
  const doc = (f) => { const t = readText(f); return t && JSON.parse(t); };
  const n = nextStep(o, await floorReady(o), doc);
  const held = holdProblems(o, n.step);
  console.log(JSON.stringify(held.length > 0 ? { step: 'held',
    held: n.step, why: held.join(' | ') } : n));
}

async function build({ file, rec, opts, flow }) {
  await flow.build(file, rec);
  if (opts.doc && !process.exitCode) {
    await deliveryCommand('file-build', file, opts.doc, opts);
  }
}

const talk = (c) => clientCommand(c.cmd, c.file, c.opts, io(c.flow));
const withIo = (command) => (c) => command(c.file, c.opts, io(c.flow));

const COMMANDS = {
  ...Object.fromEntries(CLIENT_TALK.map((name) => [name, talk])),
  cards: ({ file, opts, flow }) => cardsCommand(file, opts,
    { read: flow.read }),
  'cards-preview': ({ file, opts, flow }) => cardsPreviewCommand(file, opts,
    { read: flow.read }),
  'copy-pages': ({ file, opts, flow }) => copyPagesCommand(file, opts,
    { read: flow.read, write: flow.write }),
  'screen-choice': ({ file, opts, flow }) => screenChoiceCommand(file, opts,
    { read: flow.read }),
  'page-plan': ({ file, opts, flow }) => pagePlanCommand(file, opts,
    { read: flow.read }),
  'page-yes': ({ file, opts }) => pageYesCommand(file, opts),
  'page-make': ({ file, opts, flow }) => pageMakeCommand(file, opts,
    { read: flow.read }),
  'cards-expand': ({ file, opts, flow }) => {
    const { step: _s, build: _b, ...deps } = flow;
    return cardsExpandCommand(file, opts, deps);
  },
  amend: withIo(amendCommand),
  'new-concepts': withIo(newConceptsCommand),
  material: withIo(materialCommand),
  screens: withIo(screensCommand),
  legal: withIo(legalCommand),
  spend: withIo(spendCommand),
  'stand-in': withIo(standInCommand),
  'build-match': withIo(buildMatchCommand),
  'bar-compare': withIo(barCompareCommand),
  'owner-pick': ({ file, rec, opts, flow }) =>
    ownerPickCommand(file, rec, opts, io(flow)),
  'owner-answer': ({ file, rec, opts, flow }) =>
    ownerAnswerCommand(file, { ...opts, answers: rec }, io(flow)),
  approve: ({ file, rec, opts, flow }) => approveCommand(file, rec, opts,
    { ...io(flow), needsOf: flow.needsOf }),
  step: ({ file, rec, opts, flow }) => flow.step(file, rec, opts),
  make,
  signoff: make,
  logo: ({ file, rec }) => logo(file, rec),
  council,
  next,
  pick: ({ file, rec }) => pick(file, rec),
  motion: ({ file, rec }) => motion(file, rec),
  build,
  send: ({ file, rec, opts, flow }) => send(file, rec, opts, io(flow)),
  floor: ({ file, rec, opts }) => floorCommand(file, rec, opts),
  'visual-floor': ({ file, rec, opts }) => visualFloorCommand(file, rec,
    opts),
};

const PAID = new Set(['make', 'council', 'cards', 'cards-expand']);

export async function runCommand(cmd, file, rec, opts, flow) {
  if (!Object.hasOwn(COMMANDS, cmd)) {
    throw new Error('usage: visual-flow.mjs init|step <order.json> ...');
  }
  if (READS_SCREENS.has(cmd)) await syncFiledScreens(file, io(flow));
  // 4zq: no paid step while the profile lacks what the order holds
  if (PAID.has(cmd)) {
    const lacks = profileRefusals(flow.read(file));
    if (lacks.length > 0) return refuse(lacks);
  }
  await COMMANDS[cmd]({ cmd, file, rec, opts, flow });
}
