// Composer: textarea, send/stop, dictation. Typing always works; voice
// only adds a path and explains itself when it cannot run.
import { UI } from './i18n.js';
import { canDictate, createDictation } from './voice.js';

export function createComposer({ form, input, mic, send, hint, getLocale,
  onSubmit, onStop, isBusy, onHeard, onVoice }) {
  const t = () => UI[getLocale()];
  let dict = null;

  const grow = () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 132) + 'px';
  };
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isBusy()) return onStop();
    const v = input.value.trim();
    if (!v) return;
    input.value = '';
    grow();
    onSubmit(v);
  });

  const states = { listening: () => hint(t().listening),
    denied: () => hint(t().micDenied), error: () => hint(t().noMic),
    idle: () => {} };
  function onState(s) {
    mic.setAttribute('aria-pressed', String(s === 'listening'));
    mic.textContent = s === 'listening' ? t().micOn : t().mic;
    onVoice(s === 'listening' ? 'listening' : 'idle');
    if (s !== 'listening') onHeard('');
    states[s]?.();
    if (s === 'idle' || s === 'denied' || s === 'error') input.focus();
  }

  mic.addEventListener('click', () => {
    if (!canDictate()) return hint(t().noMic);
    dict ||= createDictation({ lang: t().speech, onState,
      onText: (v) => { input.value = v; grow(); onHeard(v); } });
    if (mic.getAttribute('aria-pressed') === 'true') return dict.stop();
    dict.setLang(t().speech);
    dict.start();
  });
  if (!canDictate()) mic.setAttribute('aria-disabled', 'true');

  return {
    setBusy(b) {
      send.textContent = b ? t().stop : t().send;
      send.classList.toggle('is-stop', b);
      form.classList.toggle('is-busy', b);
    },
    refresh() { mic.textContent = t().mic; },
    focus: () => input.focus(),
  };
}
