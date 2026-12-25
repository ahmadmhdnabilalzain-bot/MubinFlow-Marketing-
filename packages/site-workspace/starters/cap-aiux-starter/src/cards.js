// Generative UI as editorial type: ruled lists, big numerals, hairlines.
// Each renderer returns an element. No boxes, no pills, no model calls.
import { UI } from './i18n.js';

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const nf = (loc) => new Intl.NumberFormat(UI[loc].tag);

function lock(scope, chosen) {
  scope.querySelectorAll('button').forEach((x) => {
    x.disabled = true;
    x.classList.toggle('is-picked', x === chosen);
  });
}

function option(label, i, onClick) {
  const b = el('button', 'opt');
  b.type = 'button';
  b.append(el('span', 'opt-n', String(i + 1).padStart(2, '0')),
    el('span', 'opt-t', label));
  b.addEventListener('click', onClick);
  return b;
}

export function choices(part, onPick) {
  const list = el('div', 'opts');
  list.setAttribute('role', 'group');
  part.data.options.forEach((o, i) => {
    const b = option(o.label, i, () => {
      lock(list, b);
      onPick(o.label, o.id);
    });
    list.append(b);
  });
  return list;
}

export function planCard(part, loc) {
  const t = UI[loc], d = part.data, n = nf(loc);
  const sec = el('section', 'plan');
  sec.setAttribute('aria-label', t.planTitle);
  sec.append(el('p', 'label', `${t.planTitle} / ${d.business}`),
    el('h3', 'plan-title', d.title));
  for (const c of d.channels) {
    const row = el('div', 'plan-row');
    row.style.setProperty('--p', c.pct / 100);
    row.append(el('span', 'plan-name', c.label),
      el('span', 'plan-aed', n.format(c.aed)),
      el('span', 'plan-pct', `${n.format(c.pct)}%`));
    sec.append(row);
  }
  sec.append(el('p', 'label foot',
    `${n.format(d.budget)} ${t.month} / ${n.format(d.perWeek)} ${t.perWeek}`));
  return sec;
}

export function slotPicker(part, loc, onPick) {
  const t = UI[loc];
  const sec = el('section', 'days');
  sec.setAttribute('aria-label', t.pick);
  const day = new Intl.DateTimeFormat(t.tag, { weekday: 'long',
    day: 'numeric', month: 'short', timeZone: 'UTC' });
  for (const s of part.data.slots) {
    const col = el('div', 'day');
    col.setAttribute('role', 'group');
    const label = day.format(new Date(s.date + 'T00:00:00Z'));
    col.setAttribute('aria-label', label);
    col.append(el('p', 'label', label));
    for (const time of s.times) col.append(slotButton(sec, s, time, label,
      onPick));
    sec.append(col);
  }
  sec.append(el('p', 'label foot', `${t.gulf} / ${t.demoNote}`));
  return sec;
}

function slotButton(scope, s, time, label, onPick) {
  const b = el('button', 'opt slot');
  b.type = 'button';
  b.append(el('span', 'opt-t', time));
  b.addEventListener('click', () => {
    lock(scope, b);
    onPick(`${label}, ${time}`, `${s.date} ${time}`);
  });
  return b;
}

export function bookingCard(part, loc) {
  const t = UI[loc];
  const [date, time] = part.data.slot.split(' ');
  const fmt = new Intl.DateTimeFormat(t.tag, { dateStyle: 'full',
    timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
  const sec = el('section', 'booking');
  sec.setAttribute('role', 'status');
  sec.append(el('p', 'label', t.held), el('h3', 'booking-date', fmt),
    el('p', 'booking-time', time),
    el('p', 'label foot', `${t.gulf} / ${t.demoNote}`));
  return sec;
}
