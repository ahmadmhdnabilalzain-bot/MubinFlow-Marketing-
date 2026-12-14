// DOM view for the conversation. Implements the `view` contract that
// chat.js calls: user, beginAssistant, text, card, endAssistant.
import { UI } from './i18n.js';
import { choices, planCard, slotPicker, bookingCard } from './cards.js';
import { canSpeak } from './voice.js';
import { listenButton } from './listen.js';

const el = (tag, cls) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  return n;
};

export function createView({ log, status, hint, getLocale, onPick }) {
  let stick = true;
  log.addEventListener('scroll', () => {
    stick = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
  });
  const follow = () => { if (stick) log.scrollTop = log.scrollHeight; };
  const t = () => UI[getLocale()];

  function user(m) {
    const row = el('div', 'msg user');
    row.textContent = m.text;
    log.append(row);
    stick = true;
    follow();
  }

  function beginAssistant() {
    const root = el('div', 'msg bot');
    root.setAttribute('aria-busy', 'true');
    const body = el('div', 'bot-body');
    const dots = el('span', 'dots');
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i></i><i></i><i></i>';
    body.append(dots);
    root.append(body);
    log.append(root);
    status.textContent = t().thinking;
    follow();
    return { root, body, dots, node: null, caret: null };
  }

  function settle(h) { h.dots?.remove(); h.dots = null; }

  function text(h, part, delta) {
    settle(h);
    if (!h.node || h.node.part !== part) {
      h.node?.p.classList.remove('streaming');
      const p = el('p', 'bot-text streaming');
      h.node = { part, p, tn: document.createTextNode('') };
      p.append(h.node.tn);
      h.body.append(p);
    }
    h.node.tn.data += delta;
    follow();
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
    if (make) h.body.append(make());
    follow();
  }

  function endAssistant(h, msg, state) {
    settle(h);
    h.node?.p.classList.remove('streaming');
    h.root.removeAttribute('aria-busy');
    const full = msg.parts.filter((p) => p.type === 'text')
      .map((p) => p.text).join(' ');
    if (state) h.body.append(note(state === 'error' ? t().failed
      : t().stopped));
    else if (full && canSpeak()) h.body.append(listenButton(full, t(), hint));
    status.textContent = state ? '' : `${t().replied}: ${full}`;
    follow();
  }

  function note(msg) {
    const p = el('p', 'bot-note');
    p.textContent = msg;
    return p;
  }

  return { user, beginAssistant, text, card, endAssistant,
    clear() { log.replaceChildren(); status.textContent = ''; } };
}
