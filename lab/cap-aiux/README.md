# cap-aiux lab

A provider-neutral conversational layer: streaming editorial answer,
guided flow with generative UI, and voice (dictation and read-aloud) in
English and Arabic. The replies are scripted, not a model, and the UI
says so. Recipe: `skills/web-developer/library/craft/cap-aiux.md`.

- `npm install`, then `npm run dev` (port 4731). `?lang=ar` for Arabic,
  `?speed=8` for fast replay, `?open` to begin at load.
- `node tools/check.mjs`: behaviour checks (transport, focus, live
  regions, fallbacks). Needs the dev server.
- `node tools/shoot.mjs` and `node tools/voice-shots.mjs`: stills in
  `shots/` at 1440x900 and 375x812.

## Layout

| Path | Job |
| --- | --- |
| `server/sse-plugin.js` | `POST /api/chat` as server-sent events |
| `server/ai-sdk-route.example.js` | how a real model replaces the mock |
| `src/mock/` | copy, turn machine, timed replay (the fake "model") |
| `src/adapter.js`, `src/sse.js` | adapter interface, SSE reader |
| `src/chat.js` | message store, one stream, abort (no DOM) |
| `src/view.js`, `src/cards.js` | DOM, live regions, typographic UI |
| `src/field.js`, `src/kinetic.js` | live canvas, kinetic transcript |
| `src/composer.js`, `src/voice.js` | input and Web Speech |
