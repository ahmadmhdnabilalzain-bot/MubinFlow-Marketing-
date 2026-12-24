# Sound on the web: Web Audio, autoplay and cues

Verified: 2026-12-14 (browser autoplay run here; MDN read).

Use when: a rich site wants a click, a whoosh, a soft ambient bed or a
video with sound. Not for: music players or podcasts (use a plain
`<audio>` element), and never for sound that cannot be turned off.

Map: the policy from "Autoplay"; code from "Graph"; the choice from
"Choosing".

## Autoplay

- Rule: create or resume the context from inside a user gesture
  (normally a click). An `AudioContext` made outside a gesture starts
  `suspended`; call `resume()` in a click handler. [S11200]
- Rule: one `AudioContext` for the page, reused; it is fine for many
  sources. [S11202]
- Rule: the first screen is silent. Offer a sound toggle, default off,
  and remember the choice per visitor. [judgment]
- Rule: sound starts only after a press on a control that names sound
  (a plain first press or scroll is not consent), and a sound switch
  stays visible on every screen, the phone included.
- Rule: autoplay blocking applies to media with an active audio track;
  a video with no audio track, or a muted one, is not blocked. So the
  silent hero loop stays silent and sound starts only on a click.
  [S11201]
- Ran here: in headless Chrome for Testing 158 an `AudioContext` was
  `running` before any click even with
  `--autoplay-policy=document-user-activation-required`, so the
  suspended state could not be reproduced there; the documented rule
  above is what to build to, and a real phone test is needed.

## Graph

```js
let ctx;
const bank = new Map();
export async function enableSound(urls) {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") await ctx.resume();
  for (const [name, url] of Object.entries(urls)) {
    const buf = await (await fetch(url)).arrayBuffer();
    bank.set(name, await ctx.decodeAudioData(buf));
  }
}
export function cue(name, gain = 0.4) {
  if (!ctx || !bank.has(name)) return;
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = bank.get(name);
  g.gain.value = gain;
  src.connect(g).connect(ctx.destination);
  src.start();
}
```

- Call `enableSound` from the toggle's click. Short cues are decoded
  into buffers (precise, low latency); long beds stream from an
  `<audio>` element through `createMediaElementSource`. [S11200]
- Starting point: cues under 1 s, 0.2 to 0.5 gain, one bed at 0.1 to
  0.2, fade over 0.5 s on toggle (`gain.linearRampToValueAtTime`).
  [judgment]
- Format: AAC or MP3 at 96 to 128 kbps for beds; short cues as small
  files, 10 to 40 KB each. Measure; do not guess. [judgment]
- Libraries: howler.js for simple cues across browsers; tone.js only
  for synthesis and scheduling. Check each licence on the day. [S11200]

## Traps

- Trap: creating a context per click; nodes and memory pile up.
- Trap: decoding on every cue; decode once, play many.
- Trap: sound tied to scroll or to a 3D loop with no stop. Pause on
  `visibilitychange` hidden and on toggle off.
- Trap: sound as the only signal. Every cue pairs with a visual change
  (WCAG: never information by sound alone). [judgment]
- Trap: ignoring the silent switch and headphones; no loud first sound.

## Choosing

- Click and hover cues on a rich site: Web Audio buffers. Not the near one:
  `<audio>` per cue lags and stacks.
- One ambient bed, toggle: `<audio>` plus a gain node. Not the near one:
  buffering a long file wastes memory.
- Video with voice-over: the `<video>` element, controls. Not the near one:
  Web Audio adds nothing.
- Music or radio: plain `<audio>`. Not the near one: a graph is overkill.
- Needs synthesis or a score: tone.js. Not the near one: howler cannot
  synthesise.

Misfit: sound on a restaurant or clinic page read in public places;
leave it off unless the brief asks.

## Quality gate

- First load silent; toggle off by default; state remembered.
- Context created or resumed in a gesture; one context only.
- Every cue has a visual twin; mute and pause tested.
- Weights listed; no file over 150 KB without a reason.
