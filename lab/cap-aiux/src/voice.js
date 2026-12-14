// Voice: dictation (SpeechRecognition) and read-aloud (speechSynthesis).
// Both are optional. Each returns a status the UI turns into words, so
// the typed path always works.
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;

export const canDictate = () => Boolean(Rec);
export const canSpeak = () => 'speechSynthesis' in window
  && typeof SpeechSynthesisUtterance !== 'undefined';

// Dictation: interim text streams into `onText`; final ends the session.
export function createDictation({ lang, onText, onState }) {
  if (!Rec) return null;
  const rec = new Rec();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.onresult = (e) => {
    const text = [...e.results].map((r) => r[0].transcript).join(' ');
    onText(text, e.results[e.results.length - 1].isFinal);
  };
  rec.onstart = () => onState('listening');
  rec.onend = () => onState('idle');
  rec.onerror = (e) => onState(
    ['not-allowed', 'service-not-allowed'].includes(e.error)
      ? 'denied' : 'error');
  return {
    start() { try { rec.start(); } catch { onState('error'); } },
    stop() { try { rec.stop(); } catch { /* already stopped */ } },
    setLang(l) { rec.lang = l; },
  };
}

// Voices load late in some browsers; wait for the event once.
export function voicesReady() {
  if (!canSpeak()) return Promise.resolve([]);
  const have = speechSynthesis.getVoices();
  if (have.length) return Promise.resolve(have);
  return new Promise((res) => {
    const done = () => res(speechSynthesis.getVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 800);
  });
}

export async function pickVoice(lang) {
  const base = lang.split('-')[0];
  const all = await voicesReady();
  return all.find((v) => v.lang === lang)
    || all.find((v) => v.lang.split(/[-_]/)[0] === base) || null;
}

// Returns 'ok', 'no-voice' or 'unsupported'. Cancels any prior speech.
export async function speak(text, lang, { onEnd, onBoundary } = {}) {
  if (!canSpeak()) return 'unsupported';
  const voice = await pickVoice(lang);
  if (!voice) return 'no-voice';
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.onend = u.onerror = () => onEnd?.();
  u.onboundary = () => onBoundary?.();
  speechSynthesis.speak(u);
  return 'ok';
}

export const stopSpeaking = () => canSpeak() && speechSynthesis.cancel();
