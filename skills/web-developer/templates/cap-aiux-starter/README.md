# Conversational page starter

An editorial conversation page: the newest answer is set as large type,
choices are ruled lines, the plan and the booking are typography, and
voice (dictation and read-aloud, English and Arabic) shows on a live
canvas and as kinetic type. Replies come from a fixed sample script
behind an adapter, so it runs offline; a real model replaces one server
route. Recipe: `library/craft/cap-aiux.md`.

## Files

| Path | Job |
| --- | --- |
| `index.html`, `src/style.css` | page shell and all styling |
| `src/main.js` | wiring, begin, language |
| `src/mock/` | sample wording, turn script, timed replay |
| `src/adapter.js`, `src/sse.js` | adapter seam, event-stream reader |
| `src/chat.js` | message store, one stream, stop |
| `src/view.js`, `src/cards.js` | editorial DOM, typographic UI |
| `src/composer.js`, `src/voice.js`, `src/listen.js` | input and voice |
| `src/field.js`, `src/kinetic.js` | live canvas, kinetic transcript |
| `server/sse-plugin.js` | `POST /api/chat` as an event stream |
| `server/ai-sdk-route.example.js` | shape of a real model route |

## Make it yours

Change the wording in `src/i18n.js` and `src/mock/copy.js`, the steps
and plan in `src/mock/script.js`. Keep the badge that says the replies
are samples until a real model answers. Query values: `lang=ar`,
`open` (start the conversation at load), `speed=8` (faster replay).
