// The study store: one private network volume of our own and, while a
// lane needs it, a cheap CPU machine that holds it. No other volume and
// no other machine is ever touched.
import { API, bundle, capAt, clear, found, graphql, laneName,
  pods } from './rent.mjs';

export const VOLUME = 'mf-site-study';
export const VOLUME_GB = 40;
export const DATA_CENTRE = 'EU-RO-1';
export const KEEPER = 'mf-site-study-keep-';
/** Cheapest first: 2 or 4 cores are plenty to move files. */
export const CPU_SIZES = ['cpu3c-2-4', 'cpu3g-2-8', 'cpu5c-2-4',
  'cpu3c-4-8', 'cpu5g-4-16'];

const volumes = async (gql) => (await gql(
  '{ myself { networkVolumes { id name size dataCenterId } } }'))
  .myself.networkVolumes.filter((v) => v.name === VOLUME)
  .sort((a, b) => a.id.localeCompare(b.id));

/** Our volume, made once. Two lanes at once take the same first one. */
export async function volume(gql = graphql,
  wait = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const have = await volumes(gql);
  if (have.length) return have[0];
  await gql('mutation($i:CreateNetworkVolumeInput!){'
    + 'createNetworkVolume(input:$i){id}}', { i: { name: VOLUME,
    size: VOLUME_GB, dataCenterId: DATA_CENTRE } });
  await wait(3000);
  return (await volumes(gql))[0];
}

export function keeperInput({ size, name, token, vol, idleMs, now }) {
  const env = { VISIT_TOKEN: token, VISIT_BOOT: bundle(), VISIT_API: API,
    ...(idleMs ? { VISIT_IDLE_MS: String(idleMs) } : {}) };
  return { instanceId: size, cloudType: 'SECURE', name,
    imageName: 'node:22-bookworm', containerDiskInGb: 10,
    networkVolumeId: vol.id, volumeMountPath: '/workspace',
    dataCenterId: vol.dataCenterId, ports: '8080/http',
    terminateAfter: new Date(now + 5.25 * 3600_000).toISOString(),
    dockerArgs: 'bash -c "mkdir -p /opt/visit && echo $VISIT_BOOT '
      + '| base64 -d | tar xz -C /opt/visit && node /opt/visit/keeper.mjs"',
    env: Object.entries(env).map(([key, value]) => ({ key, value })) };
}

export async function rentKeeper({ lane, token, idleMs, gql = graphql,
  now = Date.now(), cap = capAt, replaceId, replace = false, wait }) {
  const name = KEEPER + laneName(lane).replace(/^mf-site-visit-/, '');
  const me = await pods(gql);
  cap(me.clientBalance);
  await clear(name, me, { replace, replaceId, gql });
  const vol = await volume(gql, wait);
  const why = [];
  for (const size of CPU_SIZES) {
    try {
      const d = await gql('mutation($i:deployCpuPodInput!){'
        + 'deployCpuPod(input:$i){id costPerHr}}', { i: keeperInput(
        { size, name, token, vol, idleMs, now }) })
        .catch(async (e) => {
          const p = await found(name, gql, me.pods);
          return p ? { deployCpuPod: p } : Promise.reject(e);
        });
      if (d.deployCpuPod?.id) return { id: d.deployCpuPod.id, card: size,
        usdPerHour: d.deployCpuPod.costPerHr, at: now };
    } catch (e) { why.push(`${size}: ${e.message.slice(0, 120)}`); }
  }
  throw new Error(`no store machine rented:\n  ${why.join('\n  ')}`);
}
