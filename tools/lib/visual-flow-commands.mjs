// The commands of tools/visual-flow.mjs, one entry each. `flow` is what
// the tool hands them: read, write (stamped), needsOf, agents, root,
// refusals, step and build. Delivery commands and init stay in the tool.
import { approveCommand } from './approve-command.mjs';
import { buildMatchCommand } from './build-match-command.mjs';
import { cardsPreviewCommand } from './card-preview-command.mjs';
import { cardsCommand } from './cards-command.mjs';
import { cardsExpandCommand } from './cards-expand-command.mjs';
import { CLIENT_TALK } from './visual-flow-args.mjs';
import { clientCommand } from './client-flow-commands.mjs';
import { deliveryCommand } from './delivery-dispatch.mjs';
import { floorCommand } from './floor-cli.mjs';
import { nextStep } from './brand-source.mjs';
import { holdProblems } from './order-holds.mjs';
import { ownerAnswerCommand } from './owner-answer-command.mjs';
import { ownerPickCommand } from './owner-pick.mjs';
import { readText } from './read-text.mjs';
import { spendCommand } from './spend-rule.mjs';
import { standInCommand } from './stand-in-command.mjs';
import { visualFloorCommand } from './visual-floor-cli.mjs';
import { amendCommand } from './visual-flow-amend.mjs';
import { councilCommand, floorReady } from './visual-flow-council.mjs';
import { legalCommand } from './visual-flow-legal.mjs';
import { makeDispatch } from './visual-flow-make.mjs';
import { materialCommand } from './visual-flow-material.mjs';
import { logo, motion, pick } from './visual-flow-moves.mjs';
import { screensCommand } from './visual-flow-screens.mjs';
import { send } from './visual-flow-send.mjs';

const io = ({ read, write }) => ({ read, write });

/** `make` and `signoff`: the agents make or a seat signs a document. */
const make = (c) => {
  const { read, write, needsOf, agents, root, refusals } = c.flow;
  return makeDispatch(c.cmd, c.file, c.rec, c.opts,
    { read, write, needsOf, agents, root, refusals });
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
  'cards-expand': ({ file, opts, flow }) => {
    const { step: _s, build: _b, ...deps } = flow;
    return cardsExpandCommand(file, opts, deps);
  },
  amend: withIo(amendCommand),
  material: withIo(materialCommand),
  screens: withIo(screensCommand),
  legal: withIo(legalCommand),
  spend: withIo(spendCommand),
  'stand-in': withIo(standInCommand),
  'build-match': withIo(buildMatchCommand),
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

export async function runCommand(cmd, file, rec, opts, flow) {
  if (!Object.hasOwn(COMMANDS, cmd)) {
    throw new Error('usage: visual-flow.mjs init|step <order.json> ...');
  }
  await COMMANDS[cmd]({ cmd, file, rec, opts, flow });
}
