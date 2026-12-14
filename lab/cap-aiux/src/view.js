// Editorial view. The newest assistant text is set large; earlier turns
// drop to small type above it. Implements chat.js's `view` contract.
import { UI } from './i18n.js';
import { choices, planCard, slotPicker, bookingCard } from './cards.js';
import { canSpeak } from './voice.js';
import { listenButton } from './listen.js';

const el = (tag, cls) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  return n;
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createView({ log, status, hint, getLocale, onPick, fx }) {
  const t = () => UI[getLocale()];

  function reveal(node, offset = 96) {
    const top = node.getBoundingClientRect().top + scrollY - offset;
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }

  // Scroll just far enough that the end of `node` clears the composer.
  function revealEnd(node) {
    const room = innerHeight - (document.getElementById('composer')
      .offsetHeight + 24);
    const top = node.getBoundingClientRect().bottom + scrollY - room;
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }

  function user(m) {
    const row = el('p', 'msg user');
    row.textContent = m.text;
    log.append(row);
  }

  function beginAssistant() {
    log.querySelectorAll('.bot:not(.past)').forEach((n) =>
      n.classList.add('past'));
    const root = el('div', 'msg bot');
    root.setAttribute('aria-busy', 'true');
    const dots = el('span', 'dots');
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i></i><i></i><i></i>';
    root.append(dots);
    log.append(root);
    status.textContent = t().thinking;
    reveal(root, 140);
    return { root, dots, node: null };
  }

  function settle(h) { h.dots?.remove(); h.dots = null; }

  function text(h, part, delta) {
    settle(h);
    if (!h.node || h.node.part !== part) {
      h.node?.p.classList.remove('streaming');
      const p = el('p', 'say streaming');
      h.node = { part, p, tn: document.createTextNode('') };
      p.append(h.node.tn);
      h.root.append(p);
    }
    h.node.tn.data += delta;
    fx.pulse(0.6);
  }

  function card(h, part) {
    settle(h);
    h.node?.p.classList.remove('streaming');
    const loc = getLocale();
    const make = {
      'data-choices': () => choices(part, onPick),
      'data-plan': () => planCard(part, loc),
      'data-slots': () => slotPicker(part, loc, onPick),
      'data-booking': () => bookingCard(part, loc),
    }[part.type];
    const node = make?.();
    if (node) h.root.append(node);
    if (node && ['data-plan', 'data-booking'].includes(part.type)) {
      reveal(node, 120);
    } else if (node) revealEnd(node);
    fx.pulse(1);
  }

  function endAssistant(h, msg, state) {
    settle(h);
    h.node?.p.classList.remove('streaming');
    h.root.removeAttribute('aria-busy');
    const full = msg.parts.filter((p) => p.type === 'text')
      .map((p) => p.text).join(' ');
    if (state) h.root.append(note(state === 'error' ? t().failed
      : t().stopped));
    else if (full && canSpeak()) {
      h.root.append(listenButton(full, t(), hint, fx));
    }
    status.textContent = state ? '' : `${t().replied}: ${full}`;
  }

  function note(msg) {
    const p = el('p', 'label');
    p.textContent = msg;
    return p;
  }

  return { user, beginAssistant, text, card, endAssistant,
    clear() { log.replaceChildren(); status.textContent = ''; } };
}
