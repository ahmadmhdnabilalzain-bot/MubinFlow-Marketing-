# Web 200, pool side: points 76-135

Side: pool (LEDGER 4xn, brief w-web200). Read-only audit of the
website service's knowledge against the owner's two lists. Grades:
agrees, agrees in part (the pool teaches half), conflicts (C-number, quoted
in web200-pool.md), silent (nothing found; the search is shown). A citation
is file:line of the first line that carries the rule. Dated 2026-12-21.

## 4 Accessibility (76-95)

agrees 15, in part 3, conflicts 2, silent 0

- 76 agrees: Alt on meaningful images. skills/web-blocks/placeable.md:88;
  docs/standards/ui-bans-3.md:337
- 77 agrees: Empty alt on purely decorative. docs/standards/ui-bans-3.md:337
- 78 conflicts: C1: pool says 4.5:1 but the 4sd 30% metadata step is about
  2.5:1. skills/web-developer/frameworks/accessibility-aa.md:45;
  docs/standards/ui-bans.md:53
- 79 agrees: Keyboard walk; no trap. docs/standards/automated-review.md:100
- 80 agrees: Focus ring on every control. docs/standards/judge-standards.md:59
- 81 agrees: Skip link first. docs/standards/judge-standards.md:44
- 82 agrees: Real landmarks, not divs. docs/standards/ui-bans-3.md:339
- 83 agrees: Visible label on every field.
  docs/standards/judge-standards.md:61
- 84 agrees in part: ARIA taught in design notes; no rule against bad ARIA.
  skills/web-developer/frameworks/accessible-design.md:39
- 85 agrees: Error text tied by aria-describedby.
  skills/web-developer/frameworks/html-css-foundations.md:75;
  skills/design-foundations/phone/forms-and-keyboards.md:45
- 86 agrees: lang and dir gate. skills/web-blocks/placeable.md:84
- 87 agrees in part: Captions and transcript for video; no rule for audio
  blocks. skills/web-developer/frameworks/video-led-pages.md:22
- 88 agrees: No autoplay sound.
  skills/web-developer/frameworks/video-led-pages.md:22;
  skills/web-blocks/placeable.md:122
- 89 agrees: Reduced motion honoured.
  skills/web-developer/frameworks/accessibility-aa.md:66;
  skills/web-blocks/placeable.md:27
- 90 agrees: 200% zoom and 320 px reflow.
  skills/web-developer/frameworks/accessibility-aa.md:72
- 91 agrees: Descriptive link text. skills/web-blocks/placeable.md:89
- 92 agrees: Esc closes; focus moves in.
  skills/cro-specialist/frameworks/prompts-and-overlays.md:72
- 93 conflicts: C2: framework sets a 24 px floor; list and 4sd item 133 say
  44. skills/web-developer/frameworks/accessibility-aa.md:21;
  docs/standards/ui-bans-3.md:257
- 94 agrees: Reading order equals tree order.
  docs/standards/automated-review.md:101
- 95 agrees in part: Tree walk taught; no real screen reader run.
  docs/standards/skill-matrix-web.md:113

## 5 Infrastructure (96-115)

agrees 6, in part 4, conflicts 1, silent 9

- 96 agrees: CDN with a Dubai location.
  skills/web-developer/playbooks/core-web-vitals.md:112
- 97 agrees in part: HTTP/2 named; HTTP/3 not.
  skills/web-developer/frameworks/media-and-fonts.md:131
- 98 conflicts: C7: pool says do not enable DNSSEC on .ae unchecked.
  skills/web-developer/playbooks/domains-dns-hosting.md:99
- 99 agrees: Lower TTL to 300 s, 72 hours ahead.
  skills/web-developer/playbooks/domains-dns-hosting.md:25
- 100 agrees: SPF, DKIM, DMARC.
  skills/web-developer/playbooks/domains-dns-hosting.md:57
- 101 silent: Not covered. (searched: load.?balanc)
- 102 silent: Not covered. (searched: auto.?scal)
- 103 agrees: One-minute uptime check.
  skills/web-developer/playbooks/monitor-and-maintain.md:68
- 104 agrees: Staging behind HTTP auth and noindex.
  skills/web-developer/playbooks/landing-page-build.md:51
- 105 agrees in part: Pipeline and rollback under 10 minutes; zero-downtime
  not named. skills/web-developer/frameworks/staging-and-rollback.md:6;
  docs/standards/skill-matrix-web.md:432
- 106 silent: Not covered. (searched: reverse proxy)
- 107 silent: Not covered. (searched: IPv6)
- 108 agrees: Server location read from first byte.
  skills/web-developer/playbooks/core-web-vitals.md:112
- 109 silent: No static storage guidance. (searched: object
  storage|\bS3\b|\bR2 bucket)
- 110 silent: No certificate renewal rule. (searched:
  (auto|automatic).{0,12}renew)
- 111 silent: No SSH or database port rule. (searched: port
  22|SSH.{0,30}(restrict|allow))
- 112 silent: No resource monitoring rule. (searched: CPU (usage|load)|memory
  usage)
- 113 agrees in part: Restore point and rollback; no tested recovery drill.
  skills/web-developer/frameworks/staging-and-rollback.md:13
- 114 agrees in part: Edge rewrite and edge cache notes.
  skills/seo-specialist/library/l6/edge-seo.md:1;
  skills/web-developer/library/j10/edge-caching.md:1
- 115 silent: Not covered. (searched: anycast)

## 6 Frontend (116-135)

agrees 12, in part 7, conflicts 0, silent 1

- 116 agrees: Starter templates open with a doctype.
  skills/web-developer/templates/imagery-starter/index.html:1
- 117 agrees: Starter templates declare charset.
  skills/web-developer/templates/imagery-starter/index.html:4
- 118 agrees: Viewport meta.
  skills/web-developer/frameworks/html-css-foundations.md:24
- 119 agrees: Mobile base, min-width queries; grid and flex.
  skills/web-developer/frameworks/html-css-foundations.md:80
- 120 agrees: width and height on images and video.
  skills/web-developer/frameworks/html-css-foundations.md:54;
  docs/standards/ui-bans-3.md:139
- 121 agrees: Tokens as CSS variables.
  skills/web-developer/frameworks/design-system-and-tokens.md:78
- 122 agrees: Blocks are the component set. skills/web-blocks/placeable.md:108
- 123 agrees in part: Module traps documented; strict mode not named.
  skills/web-developer/library/m13/js-modules-and-client-data.md:25
- 124 agrees: Page whole without script; fallback inside every block.
  skills/web-blocks/placeable.md:12;
  skills/web-developer/frameworks/frontend-feasibility.md:111
- 125 agrees in part: Debounce used in a build example; no rule.
  skills/web-developer/library/f4/build-tools.md:89
- 126 agrees: Observers, listeners, timers closed on leave.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:144
- 127 agrees in part: PWA and offline note exists.
  skills/web-developer/library/f4/pwa-and-offline.md:1
- 128 agrees in part: Same note.
  skills/web-developer/library/f4/pwa-and-offline.md:1
- 129 agrees in part: Favicon and share image set; ico ban.
  docs/standards/ui-bans-2.md:76; docs/standards/ui-bans-3.md:175
- 130 silent: Only a library note. (searched: error boundar)
- 131 agrees: Reads and writes apart.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:60
- 132 agrees in part: content-visibility named; contain not.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:85
- 133 agrees in part: Matrix row exists; no real handsets held.
  docs/standards/skill-matrix-web.md:655;
  skills/web-developer/playbooks/pre-launch-qa.md:35
- 134 agrees: Print styles.
  skills/web-developer/frameworks/html-css-foundations.md:151
- 135 agrees: No console errors. docs/standards/ui-bans-3.md:326;
  docs/standards/skill-matrix-web.md:192
