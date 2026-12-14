// Shows how long the scene has run: proof it never restarted.
export function startHud(el, scene, audio) {
  const tick = () => {
    const a = audio && !audio.paused ? ` · audio ${audio.currentTime.toFixed(1)} s` : '';
    el.textContent = `scene ${scene.time().toFixed(1)} s · ${scene.tier}${a}`;
  };
  tick();
  return setInterval(tick, 250);
}
