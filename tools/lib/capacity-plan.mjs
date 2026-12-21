// The steps of an order as a graph: what each waits on and what it
// needs first. The shape follows packages/piece-make: a piece makes its
// slides, shots, clips and takes one after another (`parallel: false`),
// the fix makes them side by side (`parallel: true`).
import { RESOURCE_OF } from "./capacity-inputs.mjs";

/** How many takes each shot needs: the mean spread over whole shots. */
export function takesOf(shots, mean) {
  return Array.from({ length: shots }, (_, i) =>
    Math.round((i + 1) * mean) - Math.round(i * mean));
}

function builder(order, steps) {
  let n = 0;
  return (type, after = []) => {
    const id = `${order.id}.${n++}`;
    steps.push({ id, order: order.id, client: order.client, type,
      res: RESOURCE_OF[type], after: [...after] });
    return id;
  };
}

/** Steps run one after another when `chain`, else side by side. */
function many(add, type, n, after, chain) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(add(type, chain && out.length ? [out[out.length - 1]]
      : after));
  }
  return out;
}

function still(add, m, inp, k) {
  const pics = many(add, "picture", k.pictures, [m], k.chain);
  const r = add("chromiumStill", [pics[pics.length - 1]]);
  return k.story ? [add("chromiumStill", [r])] : [r];
}

function motion(add, m, inp, k) {
  const pics = many(add, "picture", inp.motionPictures, [m], k.chain);
  const r = add("chromiumMotion", pics);
  return [add("encode", [r])];
}

function cinematic(add, m, inp, k) {
  const v = add("voice", [m]), mu = add("music", [v]);
  const head = k.chain ? [mu] : [m];
  const joins = [];
  let last = head;
  for (const t of takesOf(inp.shots, inp.takesPerShot)) {
    const takes = many(add, "clip", t, last, k.chain);
    const j = add("shotJoin", takes);
    joins.push(j);
    if (k.chain) last = [j];
  }
  return [add("reelJoin", [...joins, v, mu])];
}

/** One piece: its steps; the returned ids are what it ends with. */
function piece(add, kind, inp, k, setup) {
  const m = add("model", [setup]);
  const make = { static: still, carousel: still, motion, cinematic }[kind];
  const kk = { ...k, pictures: kind === "carousel" ? inp.carouselSlides
    : 1, story: kind === "static" };
  const ends = make(add, m, inp, kk);
  return [add("publish", ends)];
}

/** The plan of an order: social (package 1 or 2), website or logo. */
export function orderPlan(order, inp, parallel) {
  const steps = [], add = builder(order, steps);
  const k = { chain: !parallel };
  if (order.kind === "website") return websitePlan(add, steps);
  if (order.kind === "logo") return logoPlan(add, steps);
  const setup = many(add, "model", inp.setupRuns, [], true);
  const gate = setup[setup.length - 1];
  for (const [kind, n] of Object.entries(inp.mix[order.pkg])) {
    for (let i = 0; i < n; i++) piece(add, kind, inp, k, gate);
  }
  return steps;
}

/** A website: strategy runs, then pages built by agents, then shots. */
function websitePlan(add, steps) {
  const plan = many(add, "model", 4, [], true);
  const pages = many(add, "model", 12, [plan[3]], false);
  many(add, "chromiumStill", 12, pages, false);
  return steps;
}

/** A logo: briefing runs, concept pictures, a render of each. */
function logoPlan(add, steps) {
  const brief = many(add, "model", 3, [], true);
  const pics = many(add, "picture", 8, [brief[2]], false);
  many(add, "chromiumStill", 4, pics, false);
  return steps;
}

/** The unit kind of a step in the host's table of kinds. */
export const unitKindOf = (s) => s.res === "model" ? "agent-run"
  : "finish-act";
