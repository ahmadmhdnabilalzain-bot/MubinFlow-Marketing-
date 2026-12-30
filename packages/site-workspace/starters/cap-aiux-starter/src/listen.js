// Per-message "Read aloud" toggle. Drives the canvas while speaking and
// says why when no voice exists.
import { speak, stopSpeaking } from './voice.js';

export function listenButton(full, t, hint, fx) {
  const b = document.createElement('button');
  b.className = 'link small';
  b.type = 'button';
  b.setAttribute('aria-pressed', 'false');
  b.textContent = t.listen;
  const set = (on) => {
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? t.silence : t.listen;
    fx.setState(on ? 'speaking' : 'idle');
  };
  b.addEventListener('click', async () => {
    if (b.getAttribute('aria-pressed') === 'true') {
      stopSpeaking();
      return set(false);
    }
    const res = await speak(full, t.speech, { onEnd: () => set(false),
      onBoundary: () => fx.pulse(0.8) });
    if (res === 'ok') set(true);
    else hint(t.noVoice);
  });
  return b;
}
