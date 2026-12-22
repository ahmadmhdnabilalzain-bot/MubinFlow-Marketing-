// The social order on a real host (LEDGER 4rr, 4sk, 4sg): the job's
// ports over the host's own records, with the copywriter and the
// creative director on the runner through the knowledge door, pictures
// by Nano Banana 3 on fal, the approvals matrix and the durable zip.
// The host-prod runner loads this when MARKETING_SOCIAL_MODEL is set
// and hands the ports to `RunnerWiring.social`. Run under tsx.
import path from 'node:path';
import { guidesOfPiece } from './social-guides.mjs';
import { strangerReader } from './social-stranger.mjs';
import { buyerReader } from './social-buyer.mjs';
import { ideaChooser } from './social-ideas-first.mjs';
import { socialSeams } from './social-order-seams.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { loopWriter } from './social-loop.mjs';
import { screenSeer } from './social-monitors.mjs';
import { loopConfig, loopModels } from './gen-loop-config.mjs';
import { designerAgent } from './social-layout-agent.mjs';
import { catalogueSummary } from './social-motion.mjs';
import { filesOfOrder } from './social-motion-files.mjs';
import { briefForAll, commentPorts }
  from './social-comment-ports.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['caption', 'headline-hook', 'carousel', 'film-script'];

const root = path.resolve(import.meta.dirname, '../..');

/** The brief with the client's brand colours, when they are on file. */
export async function briefWithBrand(records, c, o, brief) {
  const brand = await records.get('social-brand', `${c}/${o}`);
  return brand?.colours ? { ...brief, brandColours: brand.colours }
    : brief;
}

/** The job's ports. `briefOf` (the host's reader of the signed
 * client-brief document) replaces the order record's brief. `agents`
 * (a test's own writer and seats, at the seat boundary) replaces the
 * model's; nothing else changes.
 * `records` is the host's (the database in production, files in a
 * trial); `base` holds the pieces' pictures;
 * `jobsRoot` holds the metered job folders and the signed briefs.
 * `catalogue` is the studio catalogue summary the writer is given for
 * a reel or a story (R3; built from the studio when not given, until
 * the knowledge pool carries it, unit R4); `motion` and `pictures`
 * replace the studio's render and the picture maker (a trial that
 * must not spend); `genPorts(c, o, dir)` the generated film's doors
 * (soc-film: a proof sends its own), `proof` lets
 * a studio proof reach a held family. */
export async function socialOrderWiring({ records, model, base, jobsRoot,
  platform = 'instagram', agents: given, briefOf: bookBrief, catalogue,
  motion, pictures, describe, genPorts, spend, proof, draw, trial,
  peopleDoor, brandOf, performanceOf, memory, filesOf, standIns, arabicGate,
  designer = given ? undefined : designerAgent(claudeAsk),
  stranger = given ? undefined : strangerReader(claudeAsk),
  buyer = given ? undefined : buyerReader(claudeAsk),
  ideas = given ? undefined : ideaChooser(claudeAsk),
  seeScreens = given ? undefined
    : screenSeer(claudeAsk, loopModels(loopConfig()).draft),
  directAsk,
  // who looks at a chosen take to lock it, and its person, on the piece
  lockSeat = given ? undefined
    : { ask: claudeAsk, model: loopModels(loopConfig()).review },
  // nothing is written before the buyer is known (4zd)
  requirePositioning = !given }) {
  const runner = path.join(root, 'packages/runner/src/index.ts');
  const store = path.join(root,
    'packages/worker-service/src/social-order-store.ts');
  const { sdkSession, doorSession, runnerSocialAgents } = await import(
    runner);
  const { recordsPorts } = await import(store);
  const runnerAgents = given ?? runnerSocialAgents({ root,
    session: doorSession(sdkSession(), { model, estimateUsd: 0.12,
      actions: ACTIONS }),
    model, limits: { maxTurns: 12, maxSeconds: 240,
      maxCostMicros: 400_000 } }, undefined, guidesOfPiece);
  // the writer is a generation (4ty): it runs the five-step loop; the
  // creative director's seat, the repair and the revision stay as they
  // were (a judge is not a generation; repair and revise follow the
  // seat's return). A test's own agents replace all of them.
  const agents = given ? runnerAgents : { ...runnerAgents,
    write: loopWriter(claudeAsk) };
  const signed = bookBrief ?? (async (c, o) => {
    const f = await records.get('social-facts', `${c}/${o}`);
    if (!f?.brief) throw new Error(`order ${o}: no confirmed brief`);
    return { business: f.brief.business, sector: f.brief.sector,
      goals: f.brief.goals, tone: f.brief.tone,
      ...Object.fromEntries(['mustNotSay', 'claimRules', 'offer', 'facts',
        'languages', 'positioning']
        .filter((k) => f.brief[k]).map((k) => [k, f.brief[k]])) };
  });
  const briefOf = briefForAll(records, async (c, o) => briefWithBrand(
    records, c, o, await signed(c, o)));
  const jobName = (o) => `INT-social-${String(o).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`;
  const said = commentPorts({ records, ask: claudeAsk, briefOf, base,
    jobsRoot, jobOf: jobName });
  const seams = socialSeams({ agents, briefOf, base, platform, jobsRoot,
    hashtags: true,
    // client memory is on for every real order (rule 4vy)
    memory: memory !== false,
    catalogue: catalogue ?? await catalogueSummary(),
    ...(motion ? { motion } : {}),
    ...(pictures ? { pictures } : {}),
    ...(describe ? { describe } : {}),
    ...(standIns === undefined ? {} : { standIns }),
    ...(arabicGate ? { arabicGate } : {}),
    ...(genPorts ? { genPorts } : {}),
    ...(spend === undefined ? {} : { spend }),
    // the design step (cap map group social-static): the client's brand
    // and earlier per-ad results come from the host's records; `proof`
    // is the studio's flag for held families, set by code, never by a
    // client or the maker
    ...(designer ? { designer } : {}), ...(stranger ? { stranger } : {}),
    ...(buyer ? { buyer } : {}), ...(ideas ? { ideas } : {}),
    requirePositioning,
    ...(seeScreens ? { seeScreens } : {}),
    ...(directAsk ? { directAsk } : {}),
    ...(lockSeat ? { lockSeat } : {}),
    saidOf: async (c, o) => (await records.list('social-acts',
      `${c}/${o}/`)).map((x) => x.value.text).filter(Boolean),
    proof: proof === true, ...(draw ? { draw } : {}),
    ...(trial ? { trial } : {}), ...(peopleDoor ? { peopleDoor } : {}),
    // the client's own files, kept on the order form (pu-file-door)
    filesOf: filesOf ?? (async (c, o) => filesOfOrder(base, c, o)),
    brandOf: brandOf ?? (async (c, o) => await records.get(
      'social-brand', `${c}/${o}`) ?? undefined),
    performanceOf: performanceOf ?? (async (c, o) => (await records.get(
      'social-performance', `${c}/${o}`))?.rows),
    ...(given ? {} : { wishFaults: said.wishFaults }),
    watchFor: said.watchFor,
    job: jobName });
  return { ports: { ...recordsPorts(records, seams),
    ...(given ? {} : { comments: said.comments,
      directions: said.directions }) }, agents };
}
