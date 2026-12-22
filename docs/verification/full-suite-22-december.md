# Full suite on the joined branch, 22 December

Counts, causes and fixes. Run on a fresh checkout in a container with
no network for tests, parts side by side on 4 cores.

## The full run

| Part | Passed | Failed | Skipped | Minutes |
| --- | ---: | ---: | ---: | ---: |
| Static checks (17) | 17 | 0 | 0 | 1.6 |
| Typecheck | all | 0 | 0 | 24 |
| Pack tests | 635 | 0 | 0 | 0.2 |
| Pack validation | all | 0 | 0 | 0.1 |
| Tool tests (6 parts) | 7418 | 14 | 8 | 90 |
| Packages | 24112 | 28 | 174 | 138 |
| Web packages | 2690 | 4 | 21 | 38 |
| Journeys | 105 | 3 | 3 | 21 |

Package and web reds under that load passed when run alone, except one
web test (a list of omissions), fixed. The three journey reds belong to
another worker's task. No test reached a model host. The WebKit device
profile cannot run here: WebKit is not installed.

## Found and fixed after it

- A journal grew past 5 MB. Fix: kept in parts of 4 MB (`host-file`).
- `next build` failed: a bundled file imported the production host. Fix: read
  moved to a Node-loaded file; test widened; build in the PR check.
- Signing loaded the whole flow tool. Fix: commands loaded on use.
- Road: design pieces had no floor verdict. Fix: scripted judge, after the
  gate is shown to refuse.
- Road: the scripted `show` step named no action. Fix: the script names the
  shower.
- Walk and trend watch queued agent runs for a period with no services; they
  retried for ever. Fix: nothing is queued without stored services.
- A new flow step was not in the app's timeline lists. Fix: listed as
  internal.
- A type suppression no longer needed. Fix: removed.

## Now

Road: 25 of 25, added to `test:core`. Web app: 1196 of 1197 before the
timeline fix, which then passed alone. `host-file`: 82 of 82.
`host-prod`: 447 passed, 2 skipped, 1 red that was the old behaviour,
corrected and passing alone.

## After the 13:41 join

Web app: 159 files, 1197 of 1197 passed, 22 minutes. Road: 25 of 25.
The web live stubs stay at 1 passed, 4 failed. The unsigned council
record and the outdated stand-in answers are fixed; the one-page
stand-in site is now refused by the site gates.

## Open

- `check:size` is red on three files of the site order: two pictures of
  5.5 MB, and the journal, which is split when the order is next opened.
- `npm run seo` and its repository test are red on the site order's own
  build, which is being worked on elsewhere.
- Owner signing takes 2.2 to 2.9 seconds, not under 1: the product
  store loads the whole marketing package.
- A client whose agent run keeps retrying gets no daily reading while
  it does: the service skips all of that client's work.
- The four scripts `web-live-stub` runs prove the one-page build, which
  the site gates now refuse: retire or rewrite them.
