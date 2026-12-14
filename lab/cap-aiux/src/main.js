// Wires page, panel, chat, composer and voice. No logic of its own
// beyond open/close, focus and language.
import { UI } from './i18n.js';
import { createAdapter } from './adapter.js';
import { createChat } from './chat.js';
import { createView } from './view.js';
import { createComposer } from './composer.js';
import { stopSpeaking } from './voice.js';
import { paintStage } from './stage.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let locale = params.get('lang') === 'ar' ? 'ar' : 'en';
const getLocale = () => locale;
const phone = matchMedia('(max-width: 640px)');

const hint = (msg) => { $('hint').textContent = msg; };
const view = createView({ log: $('log'), status: $('status'), hint,
  getLocale, onPick: (label, value) => chat.send(label, value) });
const chat = createChat({ adapter: createAdapter(), view, getLocale,
  onBusy: (b) => composer.setBusy(b) });
const composer = createComposer({ form: $('composer'), input: $('input'),
  mic: $('mic'), send: $('send'), hint, getLocale,
  onSubmit: (v) => chat.send(v), onStop: () => chat.stop(),
  isBusy: () => chat.busy });

function paint() {
  const t = UI[locale];
  document.documentElement.lang = t.lang;
  document.documentElement.dir = t.dir;
  const text = { eyebrow: t.eyebrow, h1: t.h1, lede: t.lede,
    open: t.open, 'p-title': t.title, 'p-badge': t.badge, lang: t.other,
    'lang-page': t.other, send: t.send };
  for (const [id, v] of Object.entries(text)) $(id).textContent = v;
  $('close').setAttribute('aria-label', t.close);
  $('close').textContent = '×';
  $('log').setAttribute('aria-label', t.title);
  $('input').placeholder = t.placeholder;
  $('input').setAttribute('aria-label', t.placeholder);
  $('mic').setAttribute('aria-label', t.mic);
  paintStage($('stage'), locale);
}

let opener = null;
function openPanel() {
  opener = document.activeElement;
  $('panel').hidden = false;
  document.body.classList.add('has-panel');
  $('open').setAttribute('aria-expanded', 'true');
  $('page').inert = phone.matches;
  if (!chat.messages.length && !chat.busy) chat.start();
  composer.focus();
}

function closePanel() {
  stopSpeaking();
  chat.stop();
  $('panel').hidden = true;
  document.body.classList.remove('has-panel');
  $('open').setAttribute('aria-expanded', 'false');
  $('page').inert = false;
  (opener?.isConnected ? opener : $('open')).focus();
}

function switchLang() {
  stopSpeaking();
  chat.reset();
  view.clear();
  hint('');
  locale = locale === 'en' ? 'ar' : 'en';
  paint();
  if (!$('panel').hidden) chat.start();
}

$('open').addEventListener('click', openPanel);
$('close').addEventListener('click', closePanel);
$('lang').addEventListener('click', switchLang);
$('lang-page').addEventListener('click', switchLang);
$('panel').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePanel();
});
paint();
if (params.has('open')) openPanel();
