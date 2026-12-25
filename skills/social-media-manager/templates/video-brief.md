# Template: video-brief

Produced by you; the Creative Director signs it off. Use it with the
[video brief playbook](../playbooks/video-brief.md). Production craft
sits in the shared video production pack. Consumers read: the Graphic
Designer reads Delivery specification and Shot list; the Copywriter
reads Script and Captions.

Rule: when asked to show a template, fill it for a stated example:
every field has concrete content, never a description of content. A
described field ("three short lines") cannot be checked; a filled one
can. For a video brief the filled fields include: the hook line in
words; a shot list with a duration per shot that sums to the film
length; the voice-over script with its word count and the rate that
makes it fit; the on-screen text as written lines; the logo position;
the end card with its start time. Model:
[Sahaab brief](../examples/video-brief-sahaab.md). The video sheet fields
(sheet A motion graphics, sheet B live-action or cinematic; a mixed film
gets both) live in `docs/standards/video-sheets.md`
(4oy, 4oz) and are not copied here. UGC is held (4so).

```
# Video brief (`video-brief`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from (only sources used): `content-calendar` v<n>,
  `content-pillars` v<n>, `brand-guidelines` v<n>, `creative-brief` v<n>
  when the brief answers one
- Sign-off: `creative-director`, <YYYY-MM-DD>

## Brief summary

- Brief id: the id of this brief.
- Calendar id: the id of the calendar row.
- Platform and placement: one primary, cut-downs listed.
- Objective: one measurable aim with the window.
- Audience: one sentence on who, and what they already believe.
- Single message: one sentence a viewer repeats after watching.
- Why now: the trend, date or client fact that makes it timely.

## Attention case

The case is written once, in the `creative-brief`; this document points to
it and adds only its own part. No promise of reach.

- Case of: `creative-brief` v<n> (it is in Built from).
- Copy asset whose hook is shown: the asset id.
- First frame (first two seconds): what is seen and read, in a line.


## Delivery specification

- Master ratio: one of 9x16, 1x1, 4x5, 16x9.
- Length: seconds of the master, within the platform limit; each
  cut-down on its own line with its seconds.
- Language: ar, en or both; voice language and subtitle language.
- Resolution and frame rate: pixels and fps. Native rate of the
  source, kept in every cut-down unless a platform needs a change;
  say which platform and why.
- Cut-down derivation: per cut-down, the beats lifted from the master
  and what is re-cut or re-recorded.
- Deliverables: master, cut-downs, cover frame, caption files.
- Dates: client filming (if any), first cut, review, publication
  (YYYY-MM-DD HH:MM).

## Script

- Hook: the first line, in full.
- Call to action: one action and where it points (the copywriter's
  CTA rules).

| beat | time | picture | voice | on-screen text |
|---|---|---|---|---|

Beat 1 is the hook. One idea per beat. Time as start-end in seconds.

- Voice-over: word count counted from the lines above, seconds of
  speech, and words per second (a fit of about 2 to 2.5). [judgment]
- On-screen text: every line as written, with its start-end seconds.
- Logo position: corner or centre, and the seconds it shows.
- End card: start time, length, and what it carries.

## Shot list

| shot | framing | action | location | talent | seconds |
|---|---|---|---|---|---|

One row per shot.

- Caption safe area: where captions sit clear of the interface.

## Captions

- Caption text per language, as published, with hashtags last.
- Alt text per language.
- Burned-in subtitle languages; Arabic set right to left.

## Sound

- Voice-over, location sound, music: name the cleared library or the
  licence; business accounts use libraries cleared for business.

## Claims and rights

- Claims made on screen or in speech, each with the client's named
  approver and the limits on it (what may not be said).
- Sector rule: the regulator's rule that applies, with its source tag,
  or "Not applicable:" and why.
- Talent: names, release status, minors, creator permit if paid.
- Disclosure: paid-partnership label, generated content label.
- Sensitive content checked: religion, nationality, dress, alcohol,
  pork, gambling, medical outcomes.

## Open items

| Item | Owner | Due |
|---|---|---|

Rows: each claim without its client approval yet; each missing release
or permit; each date not yet agreed.

## Hand-off

| To | What they do next | By |
|---|---|---|

Rows: Graphic Designer (cover frame, graphics), Copywriter (captions
per language), `film-producer` (the plan), Film Editor (the script and
the timing of its words).
```
