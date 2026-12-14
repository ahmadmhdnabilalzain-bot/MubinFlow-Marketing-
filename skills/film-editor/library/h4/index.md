# Index: unit H4, edit craft and the editing seats

Verified: 2026-12-14

What this unit adds to the film-editor pack. Every method states a
rule, a starting point, when to depart and the trap, and ends with a
"Choosing" part: which brief each option fits, which it does not and
why (4gx). Nothing here is a default; the brief decides. The agency
holds no Resolve Studio or Adobe seat (4bv), so the seat files teach
to manual depth for a hand-over.

## Frameworks

- [Montage and match](montage-and-match.md): metric and rhythmic
  cutting to sound, parallel cutting, the match-cut catalogue, the
  claim an adjacent pair makes.
- [Multicam and sync](multicam-method.md): sync order, per-seat
  workflow, drift, the choosing table.
- [Bins and selects](bins-and-selects.md): the scheme, metadata,
  Smart Bins, roles, keywords.
- [Colour and range in the edit](grade-in-the-edit.md): range table,
  scopes, what the editor does not do.

## Seats (references for a hand-over)

- [Resolve edit page and Fusion clips](resolve-edit-page.md)
- [Premiere and After Effects](premiere-and-ae-reference.md): Premiere
  settings read from Adobe 2026-12-14; After Effects unread.
- [Final Cut Pro](final-cut-reference.md)
- [Avid and Frame.io](avid-and-frameio.md)

## Playbooks

- [Documentary and interview film](documentary-edit.md)
- [Series, episodes and recaps](series-edit.md)

## Script, evals

- `scripts/edit-checks.mjs` with `edit-checks.test.mjs`: `tc`,
  `frames`, `asl`, `levels`, `sync`.
- Questions: `evals/film-editor/h4-questions.md`.

## What was run here (2026-12-14)

- ffmpeg: a gradient converted to video range and to full range; the
  `signalstats` filter returned luma 70 to 940 and 0 to 1023 at 10-bit
  (docs say 0 to 255; the values follow the bit depth).
- ffmpeg `drawtext` timecode at 30000/1001 from 00:00:59;28 gave
  59;28, 59;29, 01:00;02, 01:00;03; `edit-checks.mjs frames` and `tc`
  agree.
- Four colour blocks joined at 3, 4.2 and 10.6 s: the `select` scene
  score found 3, 4.2 and 10.6; `edit-checks.mjs asl 13 3 4.2 10.6`
  gave 4 shots, ASL 3.25, median 2.7, shortest 1.2, longest 6.4.
- A tone-burst file and a copy trimmed by 137 ms: `edit-checks.mjs
  sync` returned 137.
- Resolve 19.1 manual read (S7100); Final Cut pages read (S7101 to
  S7105); EBU R 103 read (S7106).
- D48 (2026-12-14): Adobe Premiere help read through a browser reader
  (S16703 to S16709); Resolve 21 manual (S16710); Final Cut (S16711);
  Avid KB and 2019 guide (S16712, S16713); Frame.io (S16714); Remotion
  licence (S16700 to S16702).
- Not read: After Effects help, Avid's product and Media Composer help
  pages (403), the books by the editors named in the montage file.
  Nothing was bought.

## Choosing

- **Cut to sound or parallel scenes**: montage and match. **Many cameras
  of one event**: multicam. **A pile of footage**: bins and selects.
- **A hand-over to a seat**: the seat file for the application named by
  the client; the pack holds no Resolve Studio or Adobe seat (4bv).
- **An interview or a series**: the documentary or series playbook, not a
  feed-film rule.
