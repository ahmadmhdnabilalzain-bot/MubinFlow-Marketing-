# Stills from a real screen recording, 24 December 2026

**Not proof, and not to be repeated.** This run showed frames of a film
to Claude, which LEDGER 4ox forbids. `order_pictures` now refuses `sheet`
and `still`; the agent asks the client for screenshots instead.

Real tool host, real client-onboarding agent. The recording is a public
CC0 screencast of MoodleNet (archive.org item
`moodle-net-screencast-for-thought-shrapnel`): 1280 by 708, 195 seconds,
26 MB. archive.org's robots.txt allows the download. It shows other
people's photos and names, so no picture of it is committed.

    node --import tsx tools/walk-live.mjs <film.mp4> <out>

## What came out

- One sheet, two stills looked at full size, two filed with the account
  name, handles, counts, face and browser bar covered.
- The covered still was opened and checked by eye: the covers sit on the
  text they were meant for.
- The agent left out the screens that were not the product and named what
  it had not covered (comments, album covers).

## What is weak

- Covers are flat grey blocks: they look like damage on a website. A
  clean re-recording is better, and the agent should ask for one.
- What is covered rests on the boxes the looking agent gives.

## Found on the way

A film sent in the chat was stored as an ordinary file, capped at 8 MB,
so this recording could not have been sent. Films are now stored as
films (up to 2 GB); a test holds it.
