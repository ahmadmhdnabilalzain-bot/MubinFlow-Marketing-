// Generative UI: each `data-*` part maps to a small DOM renderer.
// Renderers return an element; they never call the model themselves.
import { UI } from './i18n.js';

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

const nf = (loc) => new Intl.NumberFormat(UI[loc].tag);

export function choices(part, onPick) {
  const wrap = el('div', 'chips');
  wrap.setAttribute('role', 'group');
  for (const o of part.data.options) {
    const b = el('button', 'chip', o.label);
    b.type = 'button';
    b.addEventListener('click', () => {
      wrap.querySelectorAll('button').forEach((x) => {
        x.disabled = true;
        x.classList.toggle('is-picked', x === b);
      });
      onPick(o.label, o.id);
    });
    wrap.append(b);
  }
  return wrap;
}

export function planCard(part, loc) {
  const t = UI[loc], d = part.data, n = nf(loc);
  const card = el('article', 'card plan');
  card.setAttribute('aria-label', t.planTitle);
  card.append(el('p', 'card-eyebrow', `${t.planTitle} · ${d.business}`),
    el('h3', 'card-title', d.title));
  const rows = el('ul', 'mix');
  for (const c of d.channels) {
    const li = el('li', 'mix-row');
    li.style.setProperty('--w', c.pct + '%');
    li.append(el('span', 'mix-label', c.label),
      el('span', 'mix-val', `${n.format(c.aed)} · ${n.format(c.pct)}%`),
      el('span', 'mix-bar'));
    rows.append(li);
  }
  card.append(rows, el('p', 'card-foot',
    `${n.format(d.budget)} ${t.month} · ${n.format(d.perWeek)} ${t.perWeek}`));
  return card;
}

export function slotPicker(part, loc, onPick) {
  const t = UI[loc];
  const card = el('section', 'card slots');
  card.setAttribute('aria-label', t.pick);
  card.append(el('h3', 'card-title', t.pick));
  const day = new Intl.DateTimeFormat(t.tag, { weekday: 'short',
    day: 'numeric', month: 'short', timeZone: 'UTC' });
  for (const s of part.data.slots) {
    const row = el('div', 'slot-day');
    row.setAttribute('role', 'group');
    const label = day.format(new Date(s.date + 'T00:00:00Z'));
    row.setAttribute('aria-label', label);
    row.append(el('span', 'slot-label', label));
    for (const time of s.times) {
      row.append(slotButton(s, time, label, onPick));
    }
    card.append(row);
  }
  card.append(el('p', 'card-foot', `${t.gulf} · ${t.demoNote}`));
  return card;
}

function slotButton(s, time, label, onPick) {
  const b = el('button', 'slot', time);
  b.type = 'button';
  b.addEventListener('click', () => {
    b.closest('.slots').querySelectorAll('.slot').forEach((x) => {
      x.disabled = true;
      x.classList.toggle('is-picked', x === b);
    });
    onPick(`${label}, ${time}`, `${s.date} ${time}`);
  });
  return b;
}

export function bookingCard(part, loc) {
  const t = UI[loc];
  const [date, time] = part.data.slot.split(' ');
  const fmt = new Intl.DateTimeFormat(t.tag, { dateStyle: 'full',
    timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
  const card = el('article', 'card booking');
  card.setAttribute('role', 'status');
  card.append(el('p', 'card-eyebrow', t.held),
    el('h3', 'card-title', `${fmt}, ${time}`),
    el('p', 'card-foot', `${t.gulf} · ${t.demoNote}`));
  return card;
}
