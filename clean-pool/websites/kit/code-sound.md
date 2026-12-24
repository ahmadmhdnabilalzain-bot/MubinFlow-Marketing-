# Sound on a page

Road: the browser's Web Audio. Silent until a tap, one button that says
the state, quiet, and it stops when the tab is hidden. The chord is a
stand-in: the pool holds no sound yet, and ours was never listened to.

```html sound.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;
background:#14120e;font:18px system-ui}button{font:inherit;color:#e9c887;
background:none;border:1px solid #e9c887;border-radius:99px;
padding:14px 28px;min-height:48px;cursor:pointer}</style>
<button aria-pressed="false">Sound: off</button>
<script type="module" src="sound.out.js"></script>
```

```js sound.js
// sound starts from a tap, never by itself, and can be turned off
const button = document.querySelector('button');
let audio, gain;
function room() {
  audio = new AudioContext();
  gain = audio.createGain(); gain.gain.value = 0;
  const low = audio.createBiquadFilter(); low.frequency.value = 500;
  low.connect(gain).connect(audio.destination);
  for (const hz of [110, 164.81, 220.4]) { // a soft open chord, no file
    const o = audio.createOscillator(); o.frequency.value = hz;
    o.connect(low); o.start();
  }
}
button.addEventListener('click', async () => {
  if (!audio) room();
  await audio.resume();
  const on = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', on);
  button.textContent = on ? 'Sound: on' : 'Sound: off';
  gain.gain.setTargetAtTime(on ? .06 : 0, audio.currentTime, .4);
  });
document.addEventListener('visibilitychange', () => {
  if (audio) audio[document.hidden ? 'suspend' : 'resume']();
});
```
