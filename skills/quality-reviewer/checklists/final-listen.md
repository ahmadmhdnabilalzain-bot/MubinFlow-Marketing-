# Checklist: the read-back of a paid spot (automated)

You cannot hear, and nobody is asked to listen: no person is in the
loop (`LEDGER.md` 4er). A broadcast or paid audio spot is therefore
passed by a machine read-back, and your job is to run it on the
exported file and to hold the release until the result is on record.
You never write "listened" or "sounds fine". The pass line and the
honesty rule are in
`docs/standards/automated-review.md`.

## On what file
- The export that will be delivered, checked by checksum against the
  delivery sheet; never the mix preview or the master.
- Speech-to-text runs on that file, twice: once on the full mix and
  once on a phone-speaker fold-down (band-limited, mono) at the
  quiet level a phone plays.
- Done when each item below has a pass or a timecode and a fault.

## What the read-back checks, in order
- [ ] Words: the transcript matches the script word for word; no
  word cut, doubled or swallowed at an edit. Names, prices, dates
  and phone numbers match the script exactly, digits as the script
  has them.
- [ ] Arabic: the transcript is Arabic, the dialect marks match the
  brief, brand and place names match the pronunciation list; the
  reader panel then judges the transcript's meaning against the
  script.
- [ ] Clarity: the word error rate of the phone fold-down is within 2
  points of the full mix; speech stays clear over music and effects.
- [ ] Loudness measured on the export: integrated, short-term
  maximum, true peak against the delivery line's tolerance.
- [ ] Edits: no click, clip, level jump or gap at any cut, found by
  the click, clipping and silence measures; the join of two voice
  takes shows no level or room jump.
- [ ] Music: starts and ends cleanly; the licence line is on file; a
  lyric is transcribed and read against the brief.
- [ ] Synthetic voice: it is the cast voice on file, the disclosure
  label is spoken or shown where the record says
  ([label the piece](../playbooks/label-the-piece.md)).
- [ ] Last 2 seconds: the call to action and the number or address
  are in the transcript; the tail is not cut short.

## What to write back
- Per item: pass, or the timecode and the fault in a few words.
- The file checksum read, the passes run, the date and the result.
- A fault returns to the sound designer. All pass lifts the hold.
  Where the read-back fails and the fault cannot be fixed, the line
  is avoided or left out and the client is told which and why.
  Until the result is on record the spot is `held: read-back`,
  owner and what it blocks named
  ([hold](../playbooks/hold-or-release.md)).

## What you must not do
- Do not say a person listened. The words are "checked by automated
  readers": the read-back, the measures, the panel.
- Do not accept "it was fine last time": a re-export gets a new
  read-back of the changed range and the head and tail, and a
  re-measure of loudness, true peak and length on the whole file.
- Do not let the mixing agent's own read be the only read-back.
