// Wires page, chat, composer, canvas and voice. Beyond that it only
// owns begin, focus and language.
import { UI } from './i18n.js';
import { createAdapter } from './adapter.js';
import { createChat } from './chat.js';
import { createView } from './view.js';
import { createComposer } from './composer.js';
import { kinetic } from './kinetic.js';
import { stopSpeaking } from './voice.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let locale = params.get('lang') === 'ar' ? 'ar' : 'en';
const getLocale = () => locale;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// no line field is drawn behind the page (5bc): voice state is words
const fx = { setState() {}, pulse() {} };
const hint = (msg) => { $('hint').textContent = msg; };
const view = createView({ log: $('log'), status: $('status'), hint,
  getLocale, fx, onPick: (label, value) => chat.send(label, value) });
const chat = createChat({ adapter: createAdapter(), view, getLocale,
  onBusy: (b) => { composer.setBusy(b); fx.setState(b ? 'streaming'
    : 'idle'); } });
const composer = createComposer({ form: $('composer'), input: $('input'),
  mic: $('mic'), send: $('send'), hint, getLocale,
  onSubmit: (v) => chat.send(v), onStop: () => chat.stop(),
  isBusy: () => chat.busy,
  onHeard: (v) => { kinetic($('heard'), v); fx.pulse(0.9); },
  onVoice: (s) => { if (!chat.busy) fx.setState(s); } });

function paint() {
  const t = UI[locale];
  document.documentElement.lang = t.lang;
  document.documentElement.dir = t.dir;
  const text = { eyebrow: t.eyebrow, h1: t.h1, lede: t.lede, begin: t.open,
    badge: t.badge, lang: t.other, send: t.send };
  for (const [id, v] of Object.entries(text)) $(id).textContent = v;
  $('log').setAttribute('aria-label', t.title);
  $('input').placeholder = t.placeholder;
  $('input').setAttribute('aria-label', t.placeholder);
  $('mic').setAttribute('aria-label', t.mic);
  composer.refresh();
}

function begin() {
  $('composer').hidden = false;
  $('begin').setAttribute('aria-disabled', 'true');
  document.body.classList.add('talking');
  if (!chat.messages.length && !chat.busy) chat.start();
  $('input').focus({ preventScroll: true });
}

function switchLang() {
  stopSpeaking();
  chat.reset();
  view.clear();
  hint('');
  locale = locale === 'en' ? 'ar' : 'en';
  paint();
  if (!$('composer').hidden) chat.start();
}

$('begin').addEventListener('click', begin);
$('lang').addEventListener('click', switchLang);
paint();
if (params.has('open')) begin();
