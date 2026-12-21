# Checklist: script review

For the creative director (and any reviewer) reading a spoken script
before it is shown to a client. The writer and the reviewer read the same
list (4vc); it is the list the checker runs, in the
copywriter's `ad-script-fields.md`.

Run `node tools/ad-script-check.mjs <script.json>` first. A script that
fails goes back; do not argue the rule. Then read it aloud once.

## The check list

<!-- script-rules:start -->
1. **missing-field**: every field of the template is filled; the job is
   reach or revenue, the stage is one of the five, H1 to H3 each have
   words, a visual and on-screen text, and the lead has two lines or more.
2. **no-proof**: every line that claims names a proof ref in
   `proofRefs`, and that ref is quotable (a dated file), not "not yet"
   and not "never".
3. **long-sentence**: no spoken sentence of more than 18 words, in the
   hooks, the lead, the body or the call to action.
4. **no-open-question**: no stretch of more than 20 seconds, from the
   first frame to the last line, without an open question.
5. **many-asks**: one ask and one place; no second ask in the lead or
   the body.
6. **no-picture**: every lead and body line has a picture.
7. **bad-picture-source**: every picture is own, licensed or built; no
   celebrity photo, no film still.
8. **onscreen-length**: every on-screen line is 4 to 6 words.
<!-- script-rules:end -->

## What the reviewer adds by eye

- The hook, the lead's second line and the first proof say the same
  thing about the same person.
- The turn was fair: its clue appears earlier in the script.
- Words are simple and short, short, long; the stressed word is marked.
- The offer, the page after the tap and the ask agree.
- Nothing claims a result, a guarantee, an approval or a compliance
  status. A named client, a face or a quote has written consent on file.
- Arabic lines are originals, not translations, and went to the Arabic
  gate.

A script is accepted when the checker passes and every item above is a
yes. Findings stay out of pushed files if they describe a weakness.
