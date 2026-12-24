# AI UX: streaming assistant, generative UI, voice

Verified: 2026-12-14

Build a conversational touchpoint that is a page, not a widget: no
chat box, no cards, no pills (owner rule, LEDGER 4jb). The streamed
answer is set as large editorial type, choices are ruled lines of text,
and voice state lives on a live canvas and in kinetic type. It works
offline, never pretends to be a model, and swaps to a real model by
changing one server route. Starter: `skills/web-developer/templates/cap-aiux-
starter/` (Vite, no
runtime dependencies, about 20 kB of script).

## Using the starter

1. `site_workspace` act `seed` with `cap-aiux-starter`, then `install`.
2. Replace the wording in `src/i18n.js` and `src/mock/copy.js` with the
   client's own; keep one badge that says the replies are samples until
   a real model is wired in. Change the question steps and the plan
   data in `src/mock/script.js`. Keep `src/mock/` for tests only once a
   real route exists.
3. `site_workspace` act `build`, then `preview`. Check the page with
   `site_check` (every width of the list: 320, 390, 768, 1024, 1440, 1920 px and
   a phone held sideways) and `site_look` or `web_capture` at 390 and 1440, in
   English and Arabic (`?lang=ar`), with reduced motion on and off. Add `?open`
   to land straight in the conversation, and `?speed=8` to replay replies eight
   times faster.
4. For a live model, add the server route described below; the page
   needs no change.

## What the references do

- Perplexity on a phone: one centred question, the composer pinned to
  the bottom as a rounded pill; attach, mode, dictation and submit are
  labelled buttons; submit stays disabled until there is text [S39560].
- Claude product page: warm neutral ground, one dark primary button,
  copy that frames the assistant as taking a task, not answering a
  question; a dismissible card docked bottom on phone [S39561].
- Common to both: one accent, little chrome, the input is the centre of
  gravity. Both still sit inside a rounded composer; this recipe
  deliberately goes further: the page itself is the conversation, the
  newest answer is display type, a ruled line is the input, and past
  turns shrink above it. That is my own design call, not measured.
- Wire format for the real thing: AI SDK UI message stream, server-sent
  events with a `x-vercel-ai-ui-message-stream: v1` header and parts
  `text-start`, `text-delta`, `finish`, `tool-input-start`, `data-*`
  [S39562]. The starter speaks this shape, so a real route drops in.

## Architecture (five small layers)

```
mock/turn.js   answers so far -> events        (the fake "model")
mock/stream.js events -> events with timing    (token replay)
sse-plugin.js  POST /api/chat -> text/event-stream
adapter.js     stream({messages, locale, signal}) -> AsyncIterable
chat.js        store, one stream at a time, abort (no DOM)
view.js        DOM, live regions;  cards.js  data-* -> typography
field.js       live canvas; kinetic.js  transcript words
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
- Seeded jitter (a 4-line LCG) so shots repeat. A `speed` query value replays
  eight times faster for tests.

Chunk on whitespace: `str.match(/\S+\s*/g)`. It keeps Arabic words
whole and needs no segmenter.

### Honest labelling (rule, not style)

The mock is never presented as an AI. A permanent badge sits in the top bar:
"Sample replies, not a live assistant" (Arabic
equivalent). The greeting says the replies are fixed. Text the script cannot
match
gets "My replies are fixed, so I cannot read that. Please pick one of the
options" and the flow does not advance. Nothing is booked and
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

Each renderer is a piece of typography, never a box:

- `data-choices`: a ruled list, mono index `01` and the label in 2.25rem
  serif. Hover draws a 2 px rule with `scaleX` and nudges the label with
  `translateX` (mirrored in RTL). Picked: rule stays, accent colour;
  siblings drop to 32% and are disabled, never removed.
- `data-plan`: the goal as a 5.5rem headline, then one row per channel:
  name, AED figure in 2.75rem tabular numerals, share in mono. A hairline
  per row fills to the share with `scaleX(var(--p))`.
- `data-slots`: three open columns (one per day) of big times between
  hairlines; on phone one column, times inline.
- `data-booking`: the held date, then the time at up to 10rem in accent.

Rules that made them work:

- Data in, element out. A click calls `onPick(label, value)`, which
  sends a normal user message, so the transcript stays the source of
  truth. The user line shows the human label ("Tuesday 15 Dec, 14:00"),
  the wire carries the machine value.
- Newest turn large, older turns small: `beginAssistant` adds `.past`
  to earlier turns (1.25rem, 50% opacity). Nothing is removed.
- After choices or slots arrive, scroll just far enough that their end
  clears the fixed composer (`revealEnd`); for plan and booking scroll
  to their top. Without this the options hide under the input.
- Plan numbers are arithmetic on the chosen budget. No invented results.
- Slots: next three working days, Monday to Friday, in `Asia/Dubai`,
  labelled GST; format with `Intl.DateTimeFormat` (`ar-AE`, `en-GB`).

Real model: expose each card as a tool (`showPlan`, `showSlots`) and map
the `tool-showPlan` part to the same renderer. See
`server/ai-sdk-route.example.js` in the starter. That file was not run
against a live provider; it shows the shape only. Keys are
read from server env, never from `src/`, never committed.

## 3. Voice on a live canvas

`field.js` is one fixed full-viewport canvas behind the page: nine
hairline sine lines, one in the accent. Its amplitude follows state:
idle 0.22, streaming 0.55, listening 0.85, speaking 0.75, eased at 5%
per frame, plus a kick on every event (a token, a recognised result, a
spoken-word boundary) that decays by 8% per frame. Cost is one 2D path
per frame at 8 px steps; capped at device pixel ratio 2. Under reduced
motion it draws one still frame per state change, amplitude still tied
to state.
Listening also shows the transcript as kinetic type: `kinetic.js` keeps
existing word spans and animates only new words (translateY .5em and
opacity, 380 ms), so a growing interim result does not replay itself.
The textarea still holds the real text; the kinetic line is
`aria-hidden`. Speaking pulses the canvas on each `boundary` event. No
`getUserMedia`: a second permission prompt is not worth a real level
meter.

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

- No dialog: the conversation is the page. `Begin` shows the composer,
  starts the first turn and moves focus to the input with
  `preventScroll`. Nothing traps focus and nothing needs `inert`.
- Live regions: do not stream tokens into an `aria-live` region; a
  screen reader reads every fragment. Keep the log `aria-live="off"`
  with `role="log"`, mark the message `aria-busy="true"` while
  streaming, and write one sentence to a separate visually hidden
  `role="status"`: "The planner is replying", then "The planner
  replied: <full text>". Groups of options and the plan carry
  `aria-label`; the booking is `role="status"`.
- The canvas and kinetic transcript are `aria-hidden`; all information
  they show is also in text.
- Targets 32 px or more high, full-row for options; the composer font
  is at least 20 px so iOS does not zoom on focus.
- Send turns into Stop while a stream runs. Stop ends with a visible
  "Stopped." label.
- Scroll is driven by the content (see reveal rules above), smooth
  unless reduced motion asks otherwise.

## Right to left

Set `dir` and `lang` on `<html>` from one locale value and use logical
properties throughout (`inset-inline`, `margin-inline-start`,
`text-align: start`). Mirror every directional motion: `translateX`
sign on option hover, `transform-origin` on rule fills, the `→`
marker before user lines becomes `←`. Drop negative letter spacing and
raise display line height to about 1.25 for Arabic, and switch the mono
labels to the sans face with no tracking. Keep digits Latin in both
languages so the plan and the times agree. Switching language resets
the conversation: mixed-language transcripts read as broken.

## Phone and reduced motion

Phone: the same page, one column. Slot columns stack with times inline,
the headline drops to 2.75rem, the badge hides, the composer is a
ruled line with `Speak` and `Send` as text, and it respects
`env(safe-area-inset-bottom)`. Reduced motion: no entrance, blink, bob,
fill or hover nudge; the canvas becomes a still frame per state; the
caret is a static bar. Tokens still arrive over time because that is
information.

## Pitfalls hit while building it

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
5. Shots taken the moment streaming ended caught entrances and smooth
   scrolling half done. Wait about 1.1 s after the stream before a still.
   A resting pointer also triggers hover states in shots.
6. Browser test tools refuse to click `aria-disabled` buttons; force the
   click to test the fallback message.
7. This sandbox has no Arabic font but DejaVu Sans, which shapes Arabic
   correctly yet looks plain. Load IBM Plex Sans Arabic (or the
   brand's face) before judging Arabic type.
8. A composer fixed to the foot hides the options of the newest turn
   unless the scroll accounts for its height.
9. The first design (side panel, rounded cards, pills) broke the owner's
   rules: a chat widget in a box is the pattern to avoid.

## Not covered

Markdown and code blocks in replies, message editing, attachments,
tool-call progress states, citations, persistence across reloads, and
rate limits. A real model needs a server route with auth and a spend
cap before it is public.
