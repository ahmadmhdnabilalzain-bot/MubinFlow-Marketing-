// The process a title render runs in: node --import tsx title-job.mjs
// <film folder> <order json>. It files its own outcome.
import { writeState } from './title-queue.mjs';

const [dir, json] = process.argv.slice(2);
const at = (rel) => import(new URL(rel, import.meta.url).href);
const { makeTitle, titleName } = await at(
  '../../packages/studio/src/titles/make.ts');
const { planOf } = await at('../../packages/studio/src/titles/order.ts');
const order = JSON.parse(json);
const name = titleName(planOf(order));
try {
  writeState(dir, name, { status: 'done', result: await makeTitle(order,
    dir) });
} catch (e) {
  writeState(dir, name, { status: 'failed', error: String(e?.message ?? e) });
  process.exitCode = 1;
}
