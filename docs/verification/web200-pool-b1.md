# Web 200b, pool side: B1-B45

Side: pool (LEDGER 4xn, brief w-web200). Read-only audit of the
website service's knowledge against the owner's two lists. Grades:
agrees, agrees in part (the pool teaches half), conflicts (C-number, quoted
in web200-pool.md), silent (nothing found; the search is shown). A citation
is file:line of the first line that carries the rule. Dated 2026-12-21.

## B1 Setup and architecture (B1-B20)

agrees 9, in part 6, conflicts 1, silent 4

- B1 agrees: Strict on; unknown for outside data (stricter than no any).
  skills/web-developer/library/f4/typescript-for-sites.md:17
- B2 silent: No folder-layout rule for site code. (searched: folder
  (structure|layout))
- B3 agrees in part: Token governance; no raw-hex lint named.
  skills/web-developer/frameworks/token-governance.md:1;
  skills/web-developer/frameworks/design-system-and-tokens.md:1
- B4 agrees: Mobile-first min-width; 320 px reflow.
  skills/design-foundations/space/breakpoints-and-containers.md:15;
  skills/web-developer/frameworks/accessibility-aa.md:72
- B5 agrees: Served HTML gate; SSR or SSG named.
  skills/web-blocks/placeable.md:40; docs/standards/seo-geo-bans.md:30
- B6 agrees: Landmarks not divs. docs/standards/ui-bans-3.md:339
- B7 conflicts: C9: list says about 250 lines; our file rule is 300 (SKILL.md
  250). docs/standards/knowledge-pack.md:38
- B8 silent: Not covered. (searched: error boundar)
- B9 silent: Not covered. (searched: absolute imports?)
- B10 silent: Not covered. (searched: logic (out of|outside) (the )?component)
- B11 agrees in part: One config object in a 3D build note.
  skills/web-developer/library/w1/3d-r3f-patterns.md:178
- B12 agrees in part: Circular-import trap documented.
  skills/web-developer/library/m13/js-modules-and-client-data.md:25
- B13 agrees: Readable slugs; one case. skills/web-blocks/placeable.md:22;
  skills/seo-specialist/frameworks/duplicates-facets.md:41
- B14 agrees: Page whole without script.
  skills/web-developer/frameworks/frontend-feasibility.md:111;
  skills/web-blocks/placeable.md:12
- B15 agrees: Server state kept apart from UI state.
  skills/web-developer/library/m13/js-modules-and-client-data.md:127
- B16 agrees in part: Optimistic UI named in a ban.
  docs/standards/ui-bans-3.md:331
- B17 agrees: Filters and tabs survive back; URL reflects state.
  skills/web-developer/playbooks/pre-launch-qa.md:55
- B18 agrees: Print styles.
  skills/web-developer/frameworks/html-css-foundations.md:151
- B19 agrees in part: Favicon and app icon rule; manifest not stated.
  docs/standards/ui-bans-2.md:76
- B20 agrees in part: No console.log clutter; dead code not named.
  docs/standards/ui-bans-3.md:326

## B2 Web vitals and assets (B21-B45)

agrees 13, in part 6, conflicts 4, silent 2

- B21 agrees: width and height; aspect-ratio on frames.
  skills/web-developer/frameworks/html-css-foundations.md:54;
  skills/web-developer/frameworks/video-led-pages.md:75
- B22 agrees: Hero eager and high.
  skills/web-developer/frameworks/html-css-foundations.md:57
- B23 agrees: Lazy below the fold.
  skills/web-developer/frameworks/html-css-foundations.md:58
- B24 agrees: AVIF or WebP with srcset.
  skills/web-developer/frameworks/media-and-fonts.md:36;
  skills/design-foundations/space/widths-and-dimensions.md:64
- B25 agrees in part: SVG icons with names; icon-font swap rule exists, so not
  banned. skills/web-developer/playbooks/design-to-dev-handoff.md:28;
  skills/web-developer/library/m13/fluid-type-and-fonts.md:46
- B26 conflicts: C5: 4sd names SF Pro and SF Arabic, which cannot be
  self-hosted. skills/web-developer/frameworks/media-and-fonts.md:128;
  docs/standards/ui-bans.md:49
- B27 conflicts: C4: pool says two weights in one file, four in another; list
  says 2-3. skills/web-developer/frameworks/media-and-fonts.md:126;
  skills/design-foundations/type/hierarchy-and-numerals.md:20
- B28 agrees: Preload one or two critical fonts and the hero.
  skills/web-developer/frameworks/media-and-fonts.md:98
- B29 agrees: Preconnect to a few origins.
  skills/cro-specialist/playbooks/b2b-software-demo-funnel.md:54
- B30 conflicts: C3: pool says no fixed node count; list says 1,500.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:155;
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:154
- B31 agrees: Third-party cap in the budget table.
  skills/web-developer/frameworks/performance-budget.md:50
- B32 agrees: Dynamic import; 3D runtime after the poster.
  skills/web-developer/library/f4/build-tools.md:86;
  skills/web-developer/frameworks/performance-budget.md:120
- B33 conflicts: C6: pool says transform and opacity "first"; filters allowed
  on small surfaces. skills/motion-design/catalogue/choosing.md:71;
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:159
- B34 agrees in part: rAF loop for scrub; debounce and throttle not stated.
  skills/web-developer/frameworks/video-led-pages.md:55
- B35 agrees: Close observers and listeners on leave.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:144
- B36 agrees in part: Inline critical CSS; unused CSS removal not stated.
  skills/web-developer/frameworks/html-css-foundations.md:94
- B37 agrees: Compression is a ban item. docs/standards/ui-bans-3.md:343
- B38 agrees: Immutable cache on hashed files.
  skills/web-developer/frameworks/media-and-fonts.md:129
- B39 silent: Not covered. (searched: parallel (data )?fetch|Promise\.all)
- B40 agrees in part: Skeleton states in a ban; sizing not stated.
  docs/standards/ui-bans-3.md:331
- B41 agrees: Top task under 50 ms.
  skills/web-developer/playbooks/pre-launch-qa.md:25
- B42 agrees in part: content-visibility named; contain not.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:85
- B43 agrees: Poster first; reduced motion and Save-Data drop the bytes.
  skills/web-developer/frameworks/video-led-pages.md:22;
  skills/web-developer/frameworks/video-led-pages.md:71
- B44 silent: Not covered. (searched: tree.?shak.{0,40}(must|always|rule))
- B45 agrees in part: PWA and offline note.
  skills/web-developer/library/f4/pwa-and-offline.md:1
