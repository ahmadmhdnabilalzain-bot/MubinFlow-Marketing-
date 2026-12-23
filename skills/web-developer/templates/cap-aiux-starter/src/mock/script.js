// Scripted turn machine. It is NOT a model: it maps the answers so far
// to fixed events. Output follows the AI SDK UI message stream shape.
import { COPY } from './copy.js';

const STEPS = ['biz', 'goal', 'budget', 'slot'];
const MIX = {
  bookings: [['search', 35], ['social', 30], ['content', 20], ['chat', 15]],
  awareness: [['social', 40], ['creators', 25], ['content', 20],
    ['search', 15]],
  sales: [['shop', 40], ['social', 30], ['chat', 15], ['content', 15]],
};
const PER_WEEK = { 5000: 3, 10000: 4, 20000: 5 };
const OPTION_IDS = {
  biz: ['food', 'health', 'retail', 'property'],
  goal: ['bookings', 'awareness', 'sales'],
  budget: ['5000', '10000', '20000'],
};

export function optionsFor(step, c) {
  return OPTION_IDS[step].map((id) => ({ id, label: c[step][id] }));
}

function matchOption(step, msg, c) {
  const text = (msg.text || '').trim().toLowerCase();
  if (msg.value && OPTION_IDS[step]?.includes(String(msg.value))) {
    return String(msg.value);
  }
  return OPTION_IDS[step].find((id) =>
    text && (c[step][id].toLowerCase() === text || text === id)) || null;
}

// Walk the user messages and return the answers and the next step.
export function readState(messages, c) {
  const answers = {};
  let step = 0;
  let missed = false;
  for (const m of messages.filter((x) => x.role === 'user')) {
    if (step >= 3) { answers.slot = m.value || m.text; step = 4; break; }
    const hit = matchOption(STEPS[step], m, c);
    missed = !hit;
    if (hit) { answers[STEPS[step]] = hit; step += 1; }
  }
  return { answers, step, missed };
}

export function buildPlan(a, c) {
  const budget = Number(a.budget);
  return {
    title: c.goal[a.goal],
    business: c.biz[a.biz],
    budget,
    perWeek: PER_WEEK[budget],
    channels: MIX[a.goal].map(([id, pct]) => ({
      id, label: c.channel[id], pct, aed: Math.round(budget * pct / 100),
    })),
  };
}

const gulfDay = new Intl.DateTimeFormat('en-US',
  { weekday: 'short', timeZone: 'Asia/Dubai' });
const gulfDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit',
  timeZone: 'Asia/Dubai',
});

// Next three working days (Monday to Friday) in Gulf time.
export function buildSlots(now = new Date()) {
  const dates = [];
  const day = new Date(now);
  while (dates.length < 3) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (!['Sat', 'Sun'].includes(gulfDay.format(day))) {
      dates.push(gulfDate.format(day));
    }
  }
  return dates.map((date) => ({ date, times: ['10:00', '14:00', '16:30'] }));
}
