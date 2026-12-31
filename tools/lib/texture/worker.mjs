// Worker thread: builds the materials it is given, one at a time.
import { parentPort, workerData } from 'node:worker_threads';
import { byId } from './recipes.mjs';
import { buildMaterial } from './build.mjs';

const rows = [];
for (const id of workerData.ids) {
  rows.push(await buildMaterial(byId(id), workerData.opts));
  parentPort.postMessage({ progress: id });
}
parentPort.postMessage({ rows });
