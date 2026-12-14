// Per-message "Read aloud" toggle. Says why when no voice exists.
import { speak, stopSpeaking } from './voice.js';

export function listenButton(full, t, hint) {
  const b = document.createElement('button');
  b.className = 'listen';
  b.type = 'button';
  b.setAttribute('aria-pressed', 'false');
  b.textContent = t.listen;
  const set = (on) => b.setAttribute('aria-pressed', String(on));
  b.addEventListener('click', async () => {
    if (b.getAttribute('aria-pressed') === 'true') {
      stopSpeaking();
      return set(false);
    }
    const res = await speak(full, t.speech, { onEnd: () => set(false) });
    if (res === 'ok') set(true);
    else hint(t.noVoice);
  });
  return b;
}
