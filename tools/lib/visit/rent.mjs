// Renting and ending the one machine of a lane, through RunPod's API (the
// network adds the key). Only machines of our own name are ever touched.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gatedFetch, jobDir, readUsage, spentUsd, withUsage,
  writeCap } from '../usage.mjs';
import { alone, forget, listed, rentedAlready, ROOT,
  write } from './rental.mjs';

export const API = 'https://api.runpod.io/graphql';
export const PREFIX = 'mf-site-visit-';
/** The owner's order of cards (strongest the account can get first). */
export const CARDS = ['NVIDIA GeForce RTX 4090', 'NVIDIA GeForce RTX 5090',
  'NVIDIA RTX 6000 Ada Generation', 'NVIDIA L40S', 'NVIDIA RTX A6000'];
// Half an hour is one site's return visit. The lanes store each site's
// recordings before they open the next, so a machine that ends early
// loses at most the visit it was on.
export const MIN_HOURS = 0.5;
// Credit no visit may use: at zero RunPod may in the end delete stored
// files, and the store holds every recording of the study.
export const KEEP_BACK = 2;
export const MIN_CORES = 12;
const IMAGE = 'node:22-bookworm';
const AGENT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  'agent');

/** The gate wants a cap on the job: the credit there is, on top of what
 * it already holds, so that old calls never stay in the way. */
export function capAt(usd) {
  const dir = jobDir(ROOT(), 'INT-site-visit');
  const held = spentUsd(readUsage(dir));
  writeCap(dir, Math.max(0, Math.round((held + usd) * 100) / 100));
}

export function graphql(query, variables) {
  // a test once rented a real machine: the real RunPod is closed to them
  if (process.env.NODE_TEST_CONTEXT) {
    return Promise.reject(new Error('no real RunPod from a test'));
  }
  return withUsage({ job: 'INT-site-visit', step: 'machine',
    role: 'web-developer', service: 'website', root: ROOT() }, async () => {
    const r = await gatedFetch(API, { method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query, variables }) });
    const j = await r.json();
    if (j.errors) throw new Error(`RunPod: ${j.errors[0].message}`);
    return j.data;
  });
}

export function laneName(lane) {
  if (!/^[a-z0-9-]{1,30}$/.test(lane)) {
    throw new Error('a lane is small letters, digits and dashes');
  }
  return PREFIX + lane;
}

export const bundle = () => execFileSync('tar', ['czf', '-', '-C', AGENT,
  '.'], { maxBuffer: 1e7 }).toString('base64');

export function deployInput({ card, name, token, idleMs, now }) {
  const env = { VISIT_LANE: name.replace(PREFIX, ''),
    VISIT_TOKEN: token, VISIT_BOOT: bundle(), VISIT_API: API,
    NVIDIA_DRIVER_CAPABILITIES: 'all',
    ...(idleMs ? { VISIT_IDLE_MS: String(idleMs) } : {}) };
  return { cloudType: 'SECURE', gpuCount: 1, gpuTypeId: card, name,
    imageName: IMAGE, containerDiskInGb: 40, volumeInGb: 0,
    ports: '8080/http', minVcpuCount: MIN_CORES,
    // RunPod's own end, should both of ours fail
    terminateAfter: new Date(now + 4.25 * 3600_000).toISOString(),
    dockerArgs: 'bash -c "mkdir -p /opt/visit && echo $VISIT_BOOT '
      + '| base64 -d | tar xz -C /opt/visit && bash /opt/visit/boot.sh"',
    env: Object.entries(env).map(([key, value]) => ({ key, value })) };
}

export const terminate = (id, gql = graphql) => gql(
  'mutation($i:PodTerminateInput!){podTerminate(input:$i)}',
  { i: { podId: id } });

export const pods = async (gql = graphql) => (await gql(
  '{ myself { clientBalance pods { id name desiredStatus costPerHr } } }'))
  .myself;

const price = async (gql) => Object.fromEntries((await gql(
  '{ gpuTypes { id securePrice } }')).gpuTypes
  .map((g) => [g.id, g.securePrice]));

async function deploy(gql, input) {
  const d = await gql('mutation($i:PodFindAndDeployOnDemandInput!){'
    + 'podFindAndDeployOnDemand(input:$i){id costPerHr vcpuCount}}',
  { i: input });
  return d.podFindAndDeployOnDemand;
}

/** Ends one of ours and waits to see it gone. */
export async function end(id, gql = graphql, cap = capAt,
  wait = (ms) => new Promise((r) => setTimeout(r, ms))) {
  cap((await pods(gql)).clientBalance);
  for (let go = 0; go < 4; go++) {
    await terminate(id, gql);
    if (!(await pods(gql)).pods.some((p) => p.id === id)) return;
    await wait(5000);
  }
  throw new Error('the machine is still listed: end it on runpod.io');
}

/** A machine of this name already there is ended only when asked. */
export async function clear(name, me, { replace, replaceId, gql,
  may = async () => false }) {
  for (const p of me.pods.filter((q) => q.name === name)) {
    if (p.id !== replaceId) {
      if (!replace) {
        throw new Error(`${name} is already running (another session, or `
          + 'a lost state): use another --lane, or add --replace');
      }
      if (!await may(p)) {
        throw new Error(`${name} may hold recordings that are nowhere else: `
          + 'fetch them first, or add --discard');
      }
    }
    await terminate(p.id, gql);
  }
}

/** After an answer that says nothing certain: did a new machine start?
 * One that was there `before` is never taken for it. */
export async function found(name, gql, before) {
  const p = (await pods(gql)).pods.find((q) => q.name === name
    && !before.some((b) => b.id === q.id));
  return p ? { id: p.id, costPerHr: p.costPerHr } : null;
}

export class Unsure extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** RunPod's own "no": nothing started, nothing to wait for. */
const REFUSED = new RegExp('^RunPod: .*(no longer any instances|no instances'
  + '|does not have the resources|not available|insufficient)', 'i');

/** As `found`, but not knowing is an error: a second machine must never
 * be rented on a doubt. */
export async function sure(name, gql, before) {
  try { return await found(name, gql, before); } catch (e) {
    throw new Unsure(`cannot tell whether a machine started (${e.message}):`
      + ' look on runpod.io before trying again');
  }
}

/** After a failed rental: an answer that was lost may belong to a machine
 * the list does not show yet, so it is looked for a minute. */
export async function lookAgain(name, gql, before, error, wait = sleep) {
  const tries = REFUSED.test(error.message) ? 1 : 7;
  for (let go = 0; go < tries; go++) {
    if (go) await wait(10_000);
    const p = await sure(name, gql, before);
    if (p) return p;
  }
  return null;
}

/** Credit left once the machines already running have their time. */
export const spare = (me) => me.clientBalance - KEEP_BACK - MIN_HOURS
  * me.pods.reduce((a, p) => a + (p.costPerHr ?? 0), 0);

/** Ends a forgotten machine of this lane, then rents the first card of
 * the list that is free and that the credit covers for a visit. */
export async function rent(o) {
  return alone(laneName(o.lane), () => rentNow(o));
}

async function rentNow({ lane, token, idleMs, gql = graphql,
  now = Date.now(), cards = CARDS, cap = capAt, replace = false, may,
  wait }) {
  const name = laneName(lane);
  const me = await listed(name, () => pods(gql));
  cap(me.clientBalance);
  const had = !replace && rentedAlready(name, me);
  if (had) return had;
  await clear(name, me, { replace, gql, may });
  const usd = await price(gql);
  write(name, { token, at: now, slot: lane, over: false, stray: undefined });
  const why = [];
  for (const card of cards) {
    const hours = spare(me) / usd[card];
    if (!(hours >= MIN_HOURS)) {
      why.push(`${card}: the credit covers ${(hours || 0).toFixed(1)} h`);
      continue;
    }
    try {
      write(name, { card });
      const p = await deploy(gql,
        deployInput({ card, name, token, idleMs, now }))
        .catch(async (e) => await lookAgain(name, gql, me.pods, e, wait)
          ?? Promise.reject(e));
      if (p?.id) return { id: p.id, card, usdPerHour: p.costPerHr,
        cores: p.vcpuCount, balance: me.clientBalance, at: now };
      why.push(`${card}: none given`);
    } catch (e) {
      if (e instanceof Unsure) throw e;
      why.push(`${card}: ${e.message}`);
    }
  }
  forget(name);
  throw new Error(`no machine rented (a card needs ${MIN_HOURS} h of `
    + `credit):\n  ${why.join('\n  ')}`);
}
