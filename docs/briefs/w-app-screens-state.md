# W-APP-SCREENS: where it stands

Stopped on the lead's word before any screen was made. No seat call, no
picture, no spend.

## Done (unfinished work, not ready to merge)

- Home split into loader and view: `apps/web/src/app/client/page.tsx`,
  `apps/web/src/screens/home/`, `apps/web/src/server/screens/`.
- The view keeps a plain form of today's screen as its starting point.
  It was never looked at in a browser.
- The loader adds: the order's payment state, one next action, the
  figures behind each standing, and the client's own picture.
- `apps/web` types pass. Line lengths pass.

## Not passing

- 10 tests in 4 files fail against the split home:
  `client-home-status`, `client-home-ads-link`, `flags-off`,
  `client-ar-latin`. Mend these first.

## Not started

- The `app-screens` step itself: contract file for the seat, screen
  plan, words, pictures, TSX seat, code guard and its planted faults,
  checks in a copy, director returns, new plan after three returns,
  apply and restore, scripted test on two screens.
- The split of a second screen (`/client/account` was chosen).
- The live run for home.

## To take up later

- `claude/w-home-truth` was not on the remote when this stopped. The
  loader's `shownStage` (server/screens/home-facts.ts) stands in for
  its state function and should be replaced by it.
- The old timeline, hero, status and tile components are still in the
  tree; their own tests still use the timeline one.
