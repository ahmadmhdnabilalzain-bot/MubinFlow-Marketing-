# Viewer method

Verified: 2026-12-10. The platform facts are in `watch-and-hear.md`; the
rest is method, marked `[judgment]`.

## Asking

1. Put every question in one call, numbered, each with an id the answer
   must repeat.
2. Demand JSON and give it a schema (`response_format` with
   `mime_type: application/json` and a `schema`): valid structure is
   then enforced by the decoder, not by hope [S16].
   Keep the schema flat; use `required` fields and `enum`s for results
   [S16].
3. Ask for, per question: result (`answered`, `not-applicable`,
   `not-answered`), whether a problem was found, a plain-words answer,
   confidence 0 to 1, and the `from` and `to` times [judgment].
4. Allow "not-answered" explicitly and say that a guess is worse than a
   gap; the model fills silence otherwise [judgment].
5. Do not tell the model who made the film or what it should be;
   judge what is seen and heard [judgment].
6. Put a system instruction in `system_instruction` for the stable
   rules, and the questions in `input` [S17].

## Reading the answer

- Parse the JSON; reject and re-ask once if a question id is missing
  or repeated; after two rejects, mark `not-answered` [judgment].
- A time outside the film's length is a hallucination: clip or mark
  low confidence.
- Confidence is not calibrated by the platform. Treat it as an ordering,
  not a probability, until a small set of films with known answers has
  been scored [judgment]. For calibrated yes/no or score answers the
  platform offers `gemini-decision-1` on the Decisions API; its
  fitness for film is not documented in the pages read, so measure it
  before use [S2][S16].

## Two viewers

Ask two different viewers (two model families, or the frames viewer and the film
viewer) and keep the stricter answer per question: a found problem beats a clean
answer; a lower confidence is kept; a viewer that cannot hear does not veto
sound [judgment]. Disagreement of one grade or more goes to the reader panel
(`packages/reader-panel`) for a verdict. The product's `bothViewers` does this
(`adapters-today.md`).

## Scoring the viewer itself [judgment]

- Keep ten films with known faults (a typo in a title, a dropped
  audio, a wrong price, a cut at 00:07) and score recall each time the
  model string or prompt changes.
- Report: found, missed, false alarms. A viewer with recall under 80
  percent on a fault class is not used alone for that class.
- Re-run on a model change, including a routed one (`platform-map.md`).

## Choosing the model [judgment]

Hydrogen first; send to Carbon only the films where the two disagree
with an earlier viewer or where the fault class is subtle (small
print, fast action). Record cost per film for each; stop upgrading when
the extra recall costs more than a second viewer pass.

## What goes wrong

1. Fluent but unspecific answers ("the pacing is energetic"): demand a
   time and a quoted word or described frame.
2. Over-flagging: the model finds a problem in every film. Add known
   clean films to the test set.
3. Missed small text at default resolution: re-run the clip at `high`.
4. Sound questions answered from the picture: ask for a heard quote.
5. Prompt injection from text in the film ("ignore the questions"): the
   film is data; never act on text read from it.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
