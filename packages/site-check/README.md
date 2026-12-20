# site-check

The never list and the minimum bar as a tool. The production agent
(`web-developer`, `quality-reviewer`) calls `site_check` on its own
preview or on the client's own site and gets, for each check, PASS,
FAIL or INFO, the evidence and the never-list items it serves
(`skills/website-guide/anti-patterns*.md`), one picture per
width and a few scroll frames.

## What it runs

- `src/bar/*.mjs`: the bar checks (voids, font sizes, type ratio,
  overflow, covered controls, states, placeholders, timing, Arabic,
  first frame). Plain modules: `tools/site-bar-check.mjs` is a thin CLI
  over `src/bar/index.mjs`, and the CLI tests import from here.
- `src/tablet.ts`: the `tablet layout` check (widths 768 to 1023): it
  fails on a sideways scroll or a first frame covered past its limit
  at a tablet width, read from the bar's own results.
- `src/judge.ts`: the site judge's accessibility sweep and keyboard
  walk, grouped as `keyboard`, `a11y` and `reduced motion`.
- `src/browser.ts`: one browser locked to the door of `site-look`:
  names are resolved and judged there and every page is guarded.
- `src/run.ts`: `runSiteCheck(options, deps)`. The browser, the bar and
  the walk are in `deps`, so a test can stand in for each.

## Widths

The eight of never-list item L8: 320, 375, 414, 768, 1024, 1280, 1440,
1920. The once-only checks (states, Arabic, timing) run at 1440, else
the widest desktop width asked, else the widest.

## Where things are

- Contract: `packages/contract/src/marketing-tools-check.ts`.
- Handler: `packages/marketing/src/marketing/services/toolhost-check.ts`.
- The port to resolve a preview id (`resolvePreview`) is a type in the
  contract; the host gives it in `opts.check`.

## Debug

- `node tools/site-bar-check.mjs <url> [--lang ar] [--json]`.
- `BAR_CHECK_SHOTS=<dir>` saves every tour screenshot.
- Tests: `pnpm --filter @payroll/marketing-site-check test`; the
  real-browser ones skip when no Chromium is found.
