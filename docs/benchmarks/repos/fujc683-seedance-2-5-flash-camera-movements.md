# fujc683/seedance-2-5-flash-camera-movements

Read: 2026-12-11 (README, LICENSE and git log of a shallow clone; no
script run, nothing installed). Unit RP2, `docs/briefs/round-12.md`.

## What it is

A one-page README of camera language for text-to-video: a table of
twelve camera moves, each with a prompt phrase and a best use; a
five-part prompt template; a table of four mistakes; and twenty
copy-paste camera phrases. The repository holds `README.md` and
`LICENSE` only.

## Who made it, stars, last commit, licence

- Owner: the account `fujc683`, the same account as the reference-video
  repository, with the same banner, layout and tracking-code links to a
  paid API host. The commit author name is "apimart".
- Stars: not found (API refused, page showed none).
- Last commit: 2026-11-16.
- Licence: README badge CC BY 4.0; the `LICENSE` file holds only the
  words "CC BY 4.0". Reuse: ideas only. No phrase is copied here.

## What it does well

- The one-page shape is easy to scan: move, phrase, use.
- Four mistakes are right and cheap to teach: two camera moves at once;
  no subject motion; "cinematic" alone; a long first try.
- Gives a fixed order for a short prompt: subject and action, camera
  move, lens, light, pace.

## The method it teaches

Name the camera, because a text-to-video model otherwise picks one
(the page says a slow push-in). One move per shot. Add what the subject
is doing. Name lens, light and pace instead of "cinematic". Draft at 4 s
before a long render.

## What is new against our pack

Little. Our `frameworks/camera-and-motion-words.md` already lists the
maker's supported moves (push in, pull out, pan, orbit, follow, dive,
tilt up, handheld, first-person, one-take, dolly zoom, aerial, FPV,
bullet time), says one move per clip, how far and how fast, what holds
still and what the clip ends on. It also covers rack focus and whip pan
as rare terms. The twelve-move table is a subset of that list.

Where the two disagree:

- The page offers "whip pan" and "crash zoom" as plain phrases. Our
  file says whips and sprints smear in every family tested and advises
  making speed in the edit. The page gives no test either way. Keep our
  advice until a clip shows otherwise.
- The page's "locked-off static camera ... best for product and
  dialogue" is the opposite of the finding in
  `sirioberati-ai-filmmaking-camera-control-seedance-2-5.md`, where
  locked-off shots came out stiff. Neither source is a controlled test.
  Treat "locked off" as something to test per maker, not a rule.

The five-part template is shorter than our grammar (format, subject,
action with cause, camera start and end, light, sound, end state,
exclusions) and has no end state, sound or exclusions.

## What is wrong or unproven

- No clips, no results, no model version tested against each phrase. The
  title says "Seedance 2.5 Flash", yet nothing shows the phrases were
  tried on it.
- "Best for" column is opinion.
- The move names have no start, direction or arrival, which the
  sirioberati study found were what made an orbit actually orbit.
- Promotional links to a paid host.

## Verdict

Skip. A subset of `camera-and-motion-words.md`, thinner than our
template, with two claims that cut against what we hold and no evidence.
No pack change recommended.
