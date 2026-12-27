// One real process that rents on lane `a` from a stand-in provider kept in
// a file (site-visit-rental.test.mjs). `die` ends it inside the rental.
import fs from 'node:fs';
import { CARDS, rent } from '../lib/visit/rent.mjs';

const [world, token, how] = process.argv.slice(2);
const read = () => JSON.parse(fs.readFileSync(world, 'utf8'));
const gql = async (q, v) => {
  await new Promise((r) => setTimeout(r, 100));
  if (q.includes('myself')) {
    return { myself: { clientBalance: 20, pods: read() } };
  }
  if (q.includes('gpuTypes')) {
    return { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) };
  }
  if (how === 'die') process.kill(process.pid, 'SIGKILL');
  const pods = read();
  const pod = { id: `m${pods.length + 1}`, name: v.i.name, costPerHr: 1 };
  fs.writeFileSync(world, JSON.stringify([...pods, pod]));
  return { podFindAndDeployOnDemand: { ...pod, vcpuCount: 16 } };
};
const got = await rent({ lane: 'a', token, gql, cap: () => {},
  wait: async () => {} });
console.log(got.id);
