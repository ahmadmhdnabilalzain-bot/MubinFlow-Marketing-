#!/usr/bin/env node
// A free live run of one step of a dry order (W-RETRIEVAL): the step's
// filter comes from the order, the search returns filtered, labelled
// sections, they go on the step's record, and the reviewer of the step
// is given the same sections. No model call, no key.
import 'tsx';
import { reviewerBlock, sectionProblems, stepSearchRanked, withSections }
  from './lib/step-sections.mjs';
import { scopeFor } from './lib/knowledge-meta.mjs';
import { doneProblems } from './lib/step-loop.mjs';

const order = { id: 'dry-order-1', service: 'social-content',
  step: { artifact: 'social-calendar', kind: 'make', channel: 'instagram',
    asset: 'reel' }, ask: 'how long can I reply privately to a comment '
    + 'on our reel and what window applies to messages' };
const { hits, rerank } = await stepSearchRanked(order.ask, {
  service: order.service, kind: order.step.kind,
  channel: order.step.channel, asset: order.step.asset }, { limit: 5 });
console.log(`rerank: ${JSON.stringify(rerank)}`);
console.log(`runner scope for the task: ${JSON.stringify(scopeFor({
  services: [order.service], artifact: 'instagram-reel-brief',
  step: order.step.kind }))}`);
console.log(`order ${order.id}: ${order.service}, step `
  + `${order.step.artifact} (${order.step.kind}), channel `
  + `${order.step.channel}, asset ${order.step.asset}`);
console.log(`ask: ${order.ask}\n`);
hits.forEach((h, i) => console.log(`${i + 1}. ${h.doc.id}\n   label: `
  + `${h.doc.label}\n   score ${h.score.toFixed(2)}`));
const maker = withSections({ artifact: order.step.artifact,
  role: 'social-media-manager', orderFileVersion: 1, points: [] }, hits,
rerank);
console.log(`\nmaker record keeps ${maker.sections.length} sections:`);
maker.sections.forEach((r) => console.log(`  ${r.sha} ${r.id}`));
const block = reviewerBlock(maker);
console.log(`\nreviewer block: ${block.length} characters, holding `
  + `${maker.sections.filter((r) => block.includes(`### ${r.id} (`))
    .length} of the maker's sections`);
const same = { ...maker, reviewSections: maker.sections.map((r) => ({
  ...r })) };
console.log(`reviewer read the same: problems ${JSON.stringify(
  sectionProblems(same))}`);
console.log(`done with the same sections: ${JSON.stringify(
  doneProblems(same))}`);
const other = { ...maker, reviewSections: maker.sections.slice(1) };
console.log(`reviewer read fewer: ${JSON.stringify(
  doneProblems(other))}`);
