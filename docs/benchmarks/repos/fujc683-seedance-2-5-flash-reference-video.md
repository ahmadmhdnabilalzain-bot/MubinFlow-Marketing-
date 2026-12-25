# fujc683/seedance-2-5-flash-reference-video

Read: 2026-12-11 (README, LICENSE and git log of a shallow clone; no
script run, nothing installed). Unit RP2, `docs/briefs/round-12.md`.

Note (2026-12-24): we make film only with Muse Video 2 or Happy Wan, and
some pack files named below are gone. Check the pack before acting.

## What it is

A one-page README on two ways to steer Seedance 2.5 Flash: a first
frame (`reference_image`) and a motion reference clip
(`reference_video`). It has one curl example against an API host named
APIMart, a weak-versus-strong prompt table, and a note that clips which
drift should be made shorter and simpler. The repository holds two
files: `README.md` and `LICENSE`. There is no code.

## Who made it, stars, last commit, licence

- Owner: the account `fujc683`. The only commit author name is
  "apimart". The page is built around links with short tracking codes
  to a paid API host ("Try on APIMart", "Pricing", "Get an API key").
  My reading: a promotional page for that host, one of a series of
  near-identical repositories under the same account.
- Stars: not found. The GitHub API refused an unattached repository and
  the scraped page showed no count.
- Last commit: 2026-11-16 (one commit seen in the shallow clone).
- Licence: the README badge says CC BY 4.0. The `LICENSE` file is the
  nine characters "CC BY 4.0", not the licence text, so the grant is
  stated but not documented. Reuse: ideas only. We copy no wording in
  any case, and the CC BY attribution duty would otherwise apply.

## What it does well

- Names the two control inputs in one small table, so the reader sees
  that a first frame fixes the start and a reference clip fixes motion.
- Says plainly that a reference-video request is billed at a separate,
  higher rate. That is the one concrete fact in the page.
- The weak-versus-strong table teaches the right habit: a named
  change and a named camera beat "make it move" and "cinematic".

## The method it teaches

1. Describe what changes, not what the frame already shows.
2. Keep motion small; shorten to 4 s and re-render when a clip drifts.
3. Match the still's aspect ratio to the clip or it is cropped.
4. Use a reference clip only when the motion must be exact (a camera
   path, a dance, a turntable), because it costs more.

## What is new against our pack

Nothing of substance. Compared with
`skills/generation-specialist/playbooks/film-from-a-still.md` (list what
is in the still, move one thing, decide the ending, same ratio for the
end frame), `frameworks/camera-and-motion-words.md` and
`frameworks/higgsfield-recipe-seedance.md` (modes, references by role,
draft then finish), the README is a thinner version of what we hold.
Two small points to weigh, neither verified here:

- "Reference-video requests bill at a higher rate": the study
  `sirioberati-ai-filmmaking-camera-control-seedance-2-5.md` gives the
  same fact with numbers (reference seconds plus output seconds, on a
  different host). Our `playbooks/settings-and-cost.md` should say it
  only if the Higgsfield price table confirms it; check that table, do
  not trust either repository.
- Field names (`reference_image`, `reference_video`) are APIMart's. Ours
  are Higgsfield's (`start_image`, `image_references`, `omni_reference`
  mode). Do not mix them.

## What is wrong or unproven

- No evidence of any kind: no clip, no measurement, no price, no
  dated read of the maker's page. "Interpolates less convincingly on big
  moves" is stated as fact with nothing behind it.
- The model is "Seedance 2.5 Flash" on a reseller. Limits and prices
  there may differ from the maker's and from Higgsfield's.
- Affiliate-style links and a banner hosted in a sibling repository.
  Treat the page as marketing for a host.
- The LICENSE file is not a licence text.

## Verdict

Skip. Every useful sentence is already in our pack in fuller form. The
only action is to confirm the reference-video billing point against our
own price source and, if true, state it in the cost playbook with that
source (a pack edit for the lead, not made here).
