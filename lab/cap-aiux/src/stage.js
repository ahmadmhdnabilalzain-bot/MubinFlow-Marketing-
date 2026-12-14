// Hero stage: the real plan and slot cards, built by the same
// renderers and mock data as the panel, layered with depth. Decorative
// duplicate of the product, so it is aria-hidden and inert.
import { COPY } from './mock/copy.js';
import { buildPlan, buildSlots } from './mock/script.js';
import { planCard, slotPicker } from './cards.js';

const SAMPLE = { biz: 'food', goal: 'bookings', budget: '10000' };

export function paintStage(root, loc) {
  const c = COPY[loc];
  const plan = planCard({ data: buildPlan(SAMPLE, c) }, loc);
  const slots = slotPicker({ data: { slots: buildSlots().slice(0, 2) } },
    loc, () => {});
  root.replaceChildren(layer('back', slots), layer('front', plan));
}

function layer(depth, node) {
  const d = document.createElement('div');
  d.className = `stage-card ${depth}`;
  d.append(node);
  return d;
}
