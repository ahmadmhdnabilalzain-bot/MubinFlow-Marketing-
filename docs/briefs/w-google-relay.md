ROLE: WORKER

# Brief: Google calls go through a relay address

Branch `claude/w-google-relay`, from the integration branch
`claude/gallant-ptolemy-ow2xx9`. Report to the lead session named
in your kickoff message with `send_message`, and repeat the report
as your final message. Timebox: 60 minutes.

## Goal and done-when

Google's keys reach Google through two relays the owner runs: the
session's network adds the key as `Authorization: Bearer` on the
relay's address, and the relay sends it on as `x-goog-api-key`. A
call to `https://<google-host>/<path>` must instead go to
`<relay base>/<google-host>/<path>`. Done when:

- each Google adapter takes an optional relay base address:
  `packages/connect-google` (Places, YouTube, PageSpeed),
  `packages/viewer-av` (Gemini), and the Google adapters of
  `packages/media-gen` (`google-image.ts`, `google-film.ts`);
- with a relay base set, the adapter sends no key header of its own
  and does not require a stored key; without one, it behaves
  exactly as today;
- the base comes from configuration: `MARKETING_GOOGLE_RELAY` for
  Places, YouTube and PageSpeed, `MARKETING_GEMINI_RELAY` for
  Gemini. No relay address is written into the repository;
- tests cover both paths through the scripted HTTP seam;
- one live call each, run by you with the two variables set (the
  lead gives their values in the kickoff message): a Places text
  search, a YouTube search, a PageSpeed run and a Gemini model
  list. Free calls only; never a generation;
- `npm run check` passes.

## Scope

In: the files named above and their tests and READMEs. Out: every
other file.

## Checks to run

`pnpm install --frozen-lockfile`, each package's tests,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Files changed, the four live results (status and a one-line
summary, no key), `npm run check` result, anything left open.
