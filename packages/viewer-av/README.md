# @payroll/marketing-viewer-av

A viewer that takes a film whole, picture and sound together, and
answers the contract's questions in the contract's report.

- `createAvViewer(config)`: `watch` and `listen` (one viewing, paid
  once; the second call returns the same answers at cost 0) and
  `describe(client, { file } | { url, lengthMs })` for a film that is
  not ours.
- `bothViewers(a, b, sink?)`: asks two viewers and keeps, for each
  question, the stricter answer (rules at the top of `src/both.ts`).
- First adapter: Google's Gemini interface. The pages, the date read
  and what they did not say are at the top of `src/source.ts`. The
  model is a setting (`config.model`); prices are a dated table.
- Keys only through the Secrets port (`keyClient`, `keyRef`, the
  adapter capability). Nothing is sent unless `paidTier` is attested
  and `mayLeave(client)` says the client's record allows it; with no
  `mayLeave` nothing leaves. Cost is estimated before the call, held
  to `ceilingMicros`, and recorded after as "by table".
- Tests use a scripted HTTP seam. One live proof, not run by the
  checks: `MARKETING_VIEWER_AV_LIVE=1 MARKETING_VIEWER_AV_KEY=...
  pnpm --filter @payroll/marketing-viewer-av proof`.

## Relay

With `MARKETING_GEMINI_RELAY` set to the relay's https address (passed
as `relay` in the config, see `src/relay.ts`), every Gemini call goes
to `<relay>/<google-host>/<path>`, and this package reads and sends no
key; `keyClient` and `keyRef` are then not needed. Unset, calls go to
Google with the key in its header, as before. The address is
configuration only and is never written into the repository.

## Detail record

`DETAIL_SCHEMA`, `parseDetail` and `askDetail(file, seams)` ask for
the structure, effects, sound and hook of a whole local film as typed
JSON through the structured route (`PieceDetail`). Tests use a
recorded reply; nothing is sent unless the caller passes live seams.
