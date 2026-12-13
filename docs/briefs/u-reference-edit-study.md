ROLE: WORKER

# Brief: the owner's reference film, studied cut by cut (U-ref-edit)

Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-ref-edit`
from `origin/claude/adoring-franklin-htqrwx`. Push only there, at
least every 30 minutes. Open no pull request. Time limit 150
minutes; check `date -u`. Progress line to the lead at 90 minutes;
report at the end, both with `send_message`. Run
`pnpm install --frozen-lockfile` once.

## Why

The owner's reference film (`docs/benchmarks/higgsfield/
reference-the-fall.md`, public page `https://higgsfield.ai/s/
d1NjFzX9VVY`) was studied on 10 December for its prompt and scored
by Gemini. The owner chose it for its editing. Its edit was written
up in one paragraph of `docs/benchmarks/higgsfield-samples.md`
("The owner's reference, in detail"), and no film pack uses it: the
film editor and film producer packs do not cite it at all. Under
`LEDGER.md` 4gs and 4gt the editing craft it shows must be in the
packs the film agents load, at the bar of the best editor alive.

## Done when

1. The film is studied cut by cut, at no cost: fetch the public page
   with the pre-installed Playwright, save the video file to your
   scratchpad (never commit media), and use the system `ffmpeg`:
   - exact cut times (`select='gt(scene,0.3)'` with `showinfo`, then
     check each by eye on frames either side);
   - a frame strip per shot (first, middle, last) that you view;
   - the audio: loudness over time (`ebur128`), the hits and where
     each sits against a cut (`silencedetect`, `astats` per window).
   Paid APIs are not used.
2. `docs/benchmarks/higgsfield/reference-the-fall-edit.md`: a table
   of every shot (in and out time to the frame, length, framing,
   camera move, what moves across the cut, the cut type and its
   motivation: on action, in dust, on a sound hit, a whip). Then the
   rhythm (shot lengths, how they change over the 45 s), how scale is
   built by alternating distance, how continuity is carried (dust,
   debris, eyelines, screen direction), and how the sound drives the
   cut. Every claim names the time it was seen at.
3. The method goes into the packs, as steps a film agent follows,
   with this film as the worked example:
   - `skills/film-editor/`: the trailer and action-cut playbooks
     (`playbooks/cut-a-trailer.md`, `frameworks/trailer-structure.md`
     and any action or rhythm framework there): cut on action, cut in
     an obscuring element, carry a particle or debris across a cut,
     alternate far and near to sell scale, a hit that outruns the
     frame, the held empty frame at the end; each with its decision
     rule, default, when to depart and the trap. A worked example
     file `examples/reference-the-fall-cut.md`.
   - `skills/film-producer/`: the shot list and coverage method (how
     nine shots of about five seconds are planned so the cut works:
     what each shot must give the editor at its head and tail).
   - `skills/generation-specialist/`: how to write cut cues and
     carry-over elements into a multi-shot prompt so a generated film
     cuts like this one (link the existing `sample-patterns.md`).
   Router lines in each SKILL.md, within 250 lines.
4. Read the other film rows in `docs/benchmarks/higgsfield-samples-
   film.md`, `-film-2.md` and `docs/benchmarks/higgsfield/samples-*`
   (already paid for; do not re-run them) and add any editing method
   the best of them show that the reference lacks, with the row id.
5. `tools/landed-ref-edit.test.mjs` proves the study file and the
   pack steps are present and linked.

## Decisions made

- No new paid generation or paid model call (owner's rule on spend).
- Media files are not committed; links and measurements are.
- The film is public; it is named and linked as a reference, not
  copied. No client names. UAE only in examples other than this one.
- British spelling; lines at most 80 characters; files under about
  300 lines.

## Scope

In: the new study file, `skills/film-editor/`, `skills/
film-producer/`, `skills/generation-specialist/` (only the files
named or new example files), their SKILL.md Router lines, the landed
test. Out: everything else; do not run `npm run gen`.

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
`node --test tools/*.test.mjs`, `node --test skills/*/scripts/*.test.mjs`.

## Report

Branch and tip; cut times found; files changed; what could not be
fetched or measured and why; each check's last line.
