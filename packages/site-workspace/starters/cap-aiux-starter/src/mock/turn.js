// One assistant turn as a list of events. Pure: no timers, no network.
import { COPY } from './copy.js';
import { optionsFor, readState, buildPlan, buildSlots } from './script.js';

const text = (id, body) => [
  { type: 'text-start', id },
  { type: 'text-delta', id, delta: body },
  { type: 'text-end', id },
];

function ask(step, question, c) {
  return [...text('q' + step, question),
    { type: 'data-choices', id: 'c' + step,
      data: { step: ['biz', 'goal', 'budget'][step],
        options: optionsFor(['biz', 'goal', 'budget'][step], c) } }];
}

export function turn(messages, locale = 'en', now = new Date()) {
  const c = COPY[locale] || COPY.en;
  const { answers, step, missed } = readState(messages, c);
  const out = [{ type: 'start' }];
  if (messages.length === 0) out.push(...text('g', c.greet));
  if (missed && messages.length) out.push(...text('r' + step, c.retry));
  if (step < 3) out.push(...ask(step, [c.qBiz, c.qGoal, c.qBudget][step], c));
  else if (step === 3) {
    out.push(...text('p', c.planIntro),
      { type: 'data-plan', id: 'plan', data: buildPlan(answers, c) },
      ...text('s', c.slotsIntro),
      { type: 'data-slots', id: 'slots',
        data: { slots: buildSlots(now), locale } });
  } else {
    out.push(...text('d', c.done),
      { type: 'data-booking', id: 'bk', data: { slot: answers.slot } });
  }
  return [...out, { type: 'finish' }];
}
