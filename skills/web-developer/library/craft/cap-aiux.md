# AI UX: streaming assistant, generative UI, voice

Verified: 2026-12-14

Build a conversational touchpoint that works offline, never pretends
to be a model it is not, and swaps to a real model by changing one
server route. Lab: `lab/cap-aiux/` (Vite, no runtime dependencies).
Demo shots: `lab/cap-aiux/shots/`.

## What the references do

- Perplexity on a phone: one centred question, the composer pinned to
  the bottom as a rounded pill; attach, mode, dictation and submit are
  labelled buttons; submit stays disabled until there is text [S39560].
- Claude product page: warm neutral ground, one dark primary button,
  copy that frames the assistant as taking a task, not answering a
  question; a dismissible card docked bottom on phone [S39561].
- Common to both, and the choice made here: one accent, little chrome,
  the input is the centre of gravity. Assistant text without a bubble
  and without an avatar is my own call, not something I measured.
- Wire format for the real thing: AI SDK UI message stream, server-sent
  events with a `x-vercel-ai-ui-message-stream: v1` header and parts
  `text-start`, `text-delta`, `finish`, `tool-input-start`, `data-*`
  [S39562]. The lab speaks this shape, so a real route drops in.

## Architecture (five small layers)

```
mock/turn.js   answers so far -> events        (the fake "model")
mock/stream.js events -> events with timing    (token replay)
sse-plugin.js  POST /api/chat -> text/event-stream
adapter.js     stream({messages, locale, signal}) -> AsyncIterable
chat.js        store, one stream at a time, abort (no DOM)
view.js        DOM, live regions;  cards.js  data-* -> element
```

Keep `chat.js` free of DOM and `view.js` free of transport. The
adapter is the only seam: `sseAdapter()` for a server route,
`localMockAdapter()` for static hosting. `createAdapter()` tries SSE,
and only if the route is missing before the first event does it fall
back to the in-browser replay. After the first event an error is shown,
never swallowed and replayed.

## 1. Streaming over SSE

Server: set `content-type: text/event-stream`, `cache-control:
no-cache, no-transform`, `x-accel-buffering: no`, write
`data: <json>\n\n` per part, end with `data: [DONE]\n\n`, and abort the
generator on `res.on('close')`. Client: `fetch` + `ReadableStream`,
split on a blank line, join `data:` lines, `JSON.parse` each frame.
`EventSource` cannot POST a body or carry an abort signal, so use
`fetch`. The page I read did not show the `[DONE]` sentinel, so the
reader accepts it and also ends cleanly on body close.

### Mock timing that reads as real

Values in `mock/stream.js`, tuned by eye (no live assistant was timed):

- First token after 520 ms, with three bobbing dots until then.
- Per word (not per character) 24 ms plus 0 to 26 ms jitter.
- Extra 150 ms after `. , ; : ! ?` and the Arabic `، ؛ ؟`.
- A card part waits 380 ms before it appears.
- Seeded jitter (a 4-line LCG) so shots repeat. `?speed=8` replays
  eight times faster for tests.

Chunk on whitespace: `str.match(/\S+\s*/g)`. It keeps Arabic words
whole and needs no segmenter.

### Honest labelling (rule, not style)

The mock is never presented as an AI. A permanent badge sits under the
panel title: "Demo: scripted replies, not a real AI" (Arabic
equivalent). The greeting says "scripted". Text the script cannot match
gets "I only follow a fixed script, so I cannot read that. Please pick
one of the options" and the flow does not advance. Nothing is booked and
nobody is contacted; the final card says so.

## 2. Guided flow and generative UI

`turn(messages, locale)` is a pure function: it walks the user messages,
matches each to the current step's options (by `value`, label or id),
and returns events for the next step. Three questions (`data-choices`),
then `data-plan`, then `data-slots`, then `data-booking`.

Generative UI is a table from part type to renderer:

```js
const make = {
  'data-choices': () => choices(part, onPick),
  'data-plan': () => planCard(part, loc),
  'data-slots': () => slotPicker(part, loc, onPick),
  'data-booking': () => bookingCard(part, loc),
}[part.type];
if (make) h.body.append(make());
```

Rules that made the cards work:

- A card is data in, element out. It never calls the model; a click
  calls `onPick(label, value)`, which sends a normal user message. The
  chat transcript therefore stays the only source of truth.
- After a pick, disable the siblings and mark the chosen one
  (`.is-picked`). Never remove the options: the history must still read.
- The user bubble shows the human label ("Tue 15 Dec, 14:00"), the wire
  carries the machine value (`2026-12-15 14:00`).
- Plan numbers are arithmetic on the chosen budget (AED share per
  channel). No invented results, no forecasts.
- Slots: next three working days Monday to Friday in `Asia/Dubai`, three
  times a day, labelled GST. Format dates with `Intl.DateTimeFormat`
  using `ar-AE` or `en-GB`.

Real model: expose each card as a tool (`showPlan`, `showSlots`) and map
the `tool-showPlan` part to the same renderer. See
`lab/cap-aiux/server/ai-sdk-route.example.js`. That file was not run
against a live provider in this lab; it shows the shape only. Keys are
read from server env, never from `src/`, never committed.

## 3. Voice

Dictation (`voice.js`): `SpeechRecognition || webkitSpeechRecognition`,
`lang` set explicitly (`en-GB`, `ar-AE`) [S39563], `interimResults`
on, `continuous` off. Interim text streams into the input; the final
result stays in the input for the person to read and send. Do not
auto-send what a recogniser heard.

Read aloud: one toggle button per assistant message. `speechSynthesis`
voices load late, so wait for `voiceschanged` once with an 800 ms cap,
then pick an exact `lang` match, then the same base language, else none.

Fallbacks, each with words, never silence:

- No recogniser: the mic gets `aria-disabled`; a click says
  "Dictation is not available in this browser. Type instead."
- Permission denied: hint "Microphone blocked. Allow it in the site
  settings."
- No voice for the language: hint "No installed voice for this
  language. Text only."
- No `speechSynthesis`: the Read aloud button is not drawn.

Use `aria-disabled`, not `disabled`, on the mic: a disabled button
cannot be focused, so a keyboard user would never learn why.

## Accessibility

- Panel: `role="dialog"` with `aria-labelledby`, non-modal on desktop
  (the page stays usable), `inert` on the page behind it at phone width
  where the sheet covers everything.
- Focus: opening moves focus to the input; Esc closes and returns focus
  to the opener (or the open button if the opener is gone). Choosing a
  chip leaves focus where it was, so the next question never steals it.
- Live regions: do not stream tokens into an `aria-live` region; a
  screen reader reads every fragment. Keep the log `aria-live="off"`
  with `role="log"` and `tabindex="0"` for browsing, mark the message
  `aria-busy="true"` while streaming, and write one sentence to a
  separate visually hidden `role="status"`: "The planner is replying",
  then, when done, "The planner replied: <full text>". Cards carry their
  own `aria-label`; the booking card is `role="status"`.
- Targets 40 px or more; the composer font is 16 px on phone so iOS does
  not zoom on focus.
- Send turns into Stop while a stream runs (same button, label and style
  change). Stop ends with a visible "Stopped." note.
- Scroll follows the stream only while the person is within 48 px of the
  bottom; scrolling up releases it, sending re-attaches it.

## Right to left

Set `dir` and `lang` on `<html>` from one locale value and use logical
properties throughout (`inset-inline-end`, `margin-inline-end`,
`border-inline-start`, `inset-inline-start` for bars). The panel docks to
the left in Arabic by itself; the slide animation needs its own RTL
keyframe. Fill bars use `transform-origin: right` in RTL. Drop negative
letter spacing and raise display line height to about 1.25 for Arabic.
Keep digits Latin in both languages so the plan and the times agree.
Re-running the language switch resets the conversation: mixing
languages in one transcript reads as broken.

## Phone

Under 640 px the panel is a full-height sheet (`inset: 0`) with a short
rise animation, the page behind is `inert`, and the composer respects
`env(safe-area-inset-bottom)`. Chips wrap to a column naturally; slot
buttons stay three per row at 375.

## Reduced motion

`prefers-reduced-motion: reduce` removes the panel slide, card rise, bar
fill, mic pulse, dot bob and caret blink. Tokens still arrive over time,
which is information, not decoration. The caret becomes a static bar and
the three dots become a static fade so "working" still reads.

## Pitfalls hit in the lab

1. A Vite `configureServer` that returns the result of
   `server.middlewares.use(...)` returns a function, which Vite treats
   as a post hook and crashes at start. Use a block body.
2. Cancelling a `ReadableStream` reader ends the loop quietly, so Stop
   looked like success. After the loop, check `signal.aborted`.
3. Switching language while a stream runs: the old run finished after
   the reset and pushed a stale message, and its `finally` cleared the
   new run's controller. Use an epoch counter and return early when it
   changed.
4. Only the last text part lost its caret. Un-mark the previous text node
   whenever a new one starts.
5. Shots taken the moment streaming ended caught cards half faded in.
   Wait about 650 ms after the stream before a still.
6. Playwright refuses to click `aria-disabled` buttons; use
   `click({ force: true })` to test the fallback message.
7. This sandbox has no Arabic font but DejaVu Sans, which shapes Arabic
   correctly yet looks plain. Judge Arabic type on a device with Noto
   Naskh or Noto Sans Arabic.
8. The 16 px textarea rule matters: at 14 px an iPhone zooms the page.

## Not covered

Markdown and code blocks in replies, message editing, attachments,
tool-call progress states, citations, persistence across reloads, and
rate limits. A real model needs a server route with auth and a spend
cap before it is public.
