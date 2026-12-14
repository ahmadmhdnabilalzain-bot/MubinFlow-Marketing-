// A persistent sound bed. Browsers block autoplay, so the first start
// is always a user press. The element must outlive navigation.
export function wireSound(button, audio) {
  const sync = () => {
    button.setAttribute('aria-pressed', String(!audio.paused));
    button.querySelector('[data-label]').textContent =
      audio.paused ? 'Sound off' : 'Sound on';
  };
  button.addEventListener('click', async () => {
    if (audio.paused) {
      try { await audio.play(); } catch { /* blocked: stay off */ }
    } else audio.pause();
    sync();
  });
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  sync();
}
