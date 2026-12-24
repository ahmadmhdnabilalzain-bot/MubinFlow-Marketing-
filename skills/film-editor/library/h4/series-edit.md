# Playbook: cut a series, episodes and recaps

Verified: 2026-12-14

## When to use

A set of films that must feel like one thing: a 30 day Ramadan run, a
six part brand series, a weekly show with a recap. It adds series
craft to [long-form](../../../video-editing/long-form.md) and
[batch from a template](../../playbooks/batch-from-a-template.md).
Ideas, not standards (4gx).

## Brief to hand-in

Brief gives: episode count, length, release cadence, platform, the
recurring parts (open, sting, end card), and who signs each episode.
Hand-in gives: a series sheet, a project template, each episode's
cut and lock, and a continuity log.

## The method

1. The series sheet: one page with frame rate, size, audio rate,
   loudness target, colour reference, fonts, title positions, the
   timings of every recurring part (as frames), and music rules.
   Every editor works from it.
2. Build a template project with the recurring parts placed. Test it
   on episode one; then freeze it.
3. Structure each episode: cold open, title, acts, end. For a short
   episode (under 3 minutes) the cold open is one shot and a line.
4. The continuity log: per episode, what the viewer knows at the end,
   props and wardrobe that must carry, names spelled, and numbers
   quoted. A mistake in episode 4 is read in episode 5.
5. Consistency passes before sign-off: loudness within 1 LU between
   episodes; the same grade reference; the same caption style;
   title positions exact. `edit-checks.mjs tc` fixes timings
   in frames at the series rate.
6. Recaps: a recap serves a viewer who forgot or missed; choose three
   facts the next episode needs and show only those. Length 5 to 8
   seconds a fact; 15 to 25 s in all. Use the best picture from the
   earlier film, with a new line of voice if the original line
   cannot stand alone. [judgment]
7. Next-time hook: the last 5 to 10 seconds ask the question the
   next episode answers; cut to the end card.
8. Lock episode by episode; changes to the template after episode 3
   go through [change after lock](../../playbooks/change-after-lock.md).

Starting point: for a 30 episode daily run, edit in weeks of 7 with a
review of the last two episodes before the next week's starts.
[judgment]
When to depart: a run where each episode stands alone (a tips
series) needs no recap and no hook; keep only the template.
Trap: a template change mid-run moves every later title by a few
frames; use one number and write it on the sheet.
Trap: reused recap shots can show props, prices or offers that have
ended; check against the claims list each time.

## Quality gate

- The series sheet is signed before episode two begins.
- Every recurring part measures the same in every episode.
- Loudness and colour are within the sheet's limits across episodes.
- Every recap line is a fact the next episode uses.
- The continuity log is complete and read by a second reviewer agent.
- Names, dates and offers match the brief at the time of release.
- Final audit run on every episode, not on a sample.

## Worked example (invented)

Brief: Sadaf Dates (invented), a date grower, wants 30 daily films of
45 s for the holy month, plus one 60 s opener. At 24 fps: a 3 s open
(72 frames), a 4 s end card (96 frames), 38 s of story. Template
frozen at episode one. Loudness reference set once; the 30 films
measured within 0.8 LU. Recaps used only on the weekly film of day 7,
14, 21 and 28: three facts, 18 s. One continuity error found at day 12
(a farm name spelled two ways) and fixed in the template. Each film
passed the audit before release.

## Choosing

- Template with frozen parts: fits a run of ten or more films. It
  does not fit three films with different looks; build each.
- Recap: fits a story series with weekly gaps. It does not fit a
  daily run where the viewer saw yesterday; use a one-line hook.
- Cold open: fits a story series; a tips series should start on the
  answer.
- One editor for the run: fits a small series; a team needs the
  series sheet and a lead who checks consistency.
- The nearest alternative is a batch of one-off films from one
  template ([batch](../../playbooks/batch-from-a-template.md)); it is
  right where there is no story that links the films.

Related: [documentary edit](documentary-edit.md), [index](index.md).
