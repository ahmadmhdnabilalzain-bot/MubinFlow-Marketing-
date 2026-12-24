# Playbook: smart-assisted post, with judgment

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

A smart tool made or proposed part of the post: a rough cut assembled from a
transcript, captions, a voice, B-roll or a generated shot, a long source
cut into short clips, or a clean-up. The agent's own work is mostly of
this kind; this is the discipline that stops raw output reaching a
client. Fault names are in [generated faults](
../frameworks/generated-faults.md); what to hide or expose is in [hide or
expose a fault](hide-generated-faults.md). This adds the other uses, the
review of smart work as a junior's work, and the record of provenance.

## The rule

Nothing an AI made is shipped raw. Each generated piece is looked at, measured,
judged for fit and logged before it enters a cut or a file.

## Uses and the check each needs

- Rough cut from a transcript: every join, the beat order, a word cut
  mid-word, a meaning changed by a cut.
- Captions: route and read in [auto captions](auto-captions.md).
- Generated clip: the fault list at start, middle and end; the window of
  fault-free frames.
- Voice: the words equal the approved copy, names and numbers; the
  `sound-designer` judges delivery.
- B-roll suggestions: fit with the brand, a rights row, no face with a
  release problem.
- Long to short repurposing: the clip's meaning stands alone; claims keep
  their qualifiers.
- Clean-up, denoise, plain resize (720p to 1080p only; no generation
  upscaler, nothing past 1080p): artefacts such as waxy skin, smeared
  lettering, ringing, doubled edges.
- Reframe: the subject stays in the safe zone on every frame, not only
  the first.

## Steps

1. List each smart step in the film: the tool, its version if known, the date,
   the input, the output id. Done when no smart step is unnamed.
2. Look: stills at the start, middle and end of each clip and at each join,
   up to 12 a call [S19]; for motion faults the agent cannot see, ask for
   a viewer's report (`viewer confirmed`) or write `held for machine check`.
   You judge from measures and stills; state that.
3. Fix or cut: an AI cut that changes a meaning goes back to the source
   words; a clip with a fault is hidden by the edit or returned with the
   frames and the fault named (generation specialist, through the
   Director).
4. Keep the provenance. Content Credentials are the C2PA provenance
   standard, whose specifications, an explainer and AI guidance are
   public [S26]. Rules: never remove a manifest an asset carries; read the
   exported file for one and write the result (final audit item A12); an
   export that strips it is listed as an open item for the engine's owner,
   not hidden. What the specification says for a cut is in
   [content credentials](../library/m10/content-credentials-handoff.md).
5. Label per destination: the platform's own AI label and the UAE rule
   come from [compliance](../../compliance/SKILL.md) (generated
   content, platform ad policies); state which label each destination
   needs and who sets it. Not a ruling.
6. Log: one row per generated piece in the `video-deliverable`'s provenance
   section: asset, tool, prompt or input id, automated check, result, label.
7. Test your own detection: on a batch, pick a clip that you passed and ask
   a viewer if any fault was missed; record the count. A pack with no
   recorded test cannot claim its fault eye is reliable.

## Numbers to hold

- A generated clip is weakest in its first 4 to 8 frames and its last 4
  to 8 [S21][judgment]; cut into it.
- Two attempts of a shot rarely share the same faults; choose by the
  fault-free window, not by looks.
- A face held over 12 frames is checked for drift on every sixth frame.
  [judgment]
- An AI cut with more than one change per second for a calm brand is wrong
  by the pace rule, whatever the tool says.

## UAE specifics

Arabic text a tool made on screen is garbled more often than English;
treat every generated Arabic word as a fault until a blind model reader of that
language clears it. Dress, gesture and setting are judged in the cultural check
(uae.md, A13). A real person's face or voice synthesised needs written
release first (people consent in media).

## Fixture example

Daleel Home Care: a smart tool assembled a 20 s rough cut from a founder
interview. You find: a join at frame 96 that drops the word "not" (a
meaning flip: fail, back to the source), captions with one name wrong, two
generated B-roll clips whose hands fuse in the last 6 frames (cut at the
window). The label row says "generated B-roll" for the destination
that needs it; `compliance` rules on the wording.

## Failure modes

- The tool's cut trusted on pace and not on meaning.
- A manifest dropped by a re-encode and nobody read the export.
- A log with tool names and no checks.
- A viewer's report not asked for, so motion faults ship.

## Effort
Thirty minutes a film plus the viewer's report.

## Choosing

- **Use the generated piece** fits a piece that is looked at, measured, judged
  for fit and logged; raw shipping is never chosen.
- **Rough cut from a transcript** fits an interview or a talk; it does not
  fit a film whose meaning sits in the picture, where a cut by words
  changes the meaning.
- **A denoise or plain resize** fits a source with real detail; it does not
  fit a face (waxy skin) or lettering (smear): check at 100 per cent.
- **Long to short by AI** fits a clip whose meaning stands alone; claims
  keep their qualifiers or the clip is not used.
- **Name the tool and the date in the log**: a result from a tool version
  that changes cannot be repeated.
