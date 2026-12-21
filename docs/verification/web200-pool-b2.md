# Web 200b, pool side: B46-B100

Side: pool (LEDGER 4xn, brief w-web200). Read-only audit of the
website service's knowledge against the owner's two lists. Grades:
agrees, agrees in part (the pool teaches half), conflicts (C-number, quoted
in web200-pool.md), silent (nothing found; the search is shown). A citation
is file:line of the first line that carries the rule. Dated 2026-12-21.

## B3 UI and layout (B46-B65)

agrees 14, in part 4, conflicts 1, silent 1

- B46 agrees: No horizontal scroll at 360 px.
  docs/standards/skill-matrix-web.md:397
- B47 agrees: 16 px minimum body; clamp used in the owner guide.
  skills/design-foundations/type/type-scales.md:92; LEDGER.md:1943
- B48 agrees: Measure 60-75 and 65ch; one note says 45-90 (P7).
  skills/web-developer/frameworks/html-css-foundations.md:84;
  skills/design-foundations/experience/senior-page-review.md:24
- B49 agrees: Grid and flex.
  skills/web-developer/frameworks/html-css-foundations.md:85
- B50 agrees: dvh for panels. docs/standards/ui-bans-3.md:319;
  skills/design-foundations/phone/safe-areas-and-viewport.md:27
- B51 conflicts: C2: 44 px is set; 8 px spacing is not, and one framework says
  24 px. docs/standards/ui-bans-3.md:257;
  skills/web-developer/frameworks/accessibility-aa.md:21
- B52 agrees: Hover, focus and press states.
  docs/standards/judge-standards.md:63
- B53 agrees: Empty states and skeletons are bans when missing.
  docs/standards/ui-bans-3.md:289
- B54 silent: Not covered. (searched: line-clamp|text-overflow)
- B55 agrees in part: prefers-color-scheme taught; no theme-flash rule.
  skills/design-foundations/interface/colour-roles-dark-focus.md:14
- B56 agrees: 12% of viewport is the cap, stricter than 15%.
  docs/standards/ui-bans-3.md:18
- B57 agrees in part: Esc closes; outside click and route change not stated.
  skills/cro-specialist/frameworks/prompts-and-overlays.md:72
- B58 agrees in part: overscroll contained; layout shift on lock not stated.
  skills/design-foundations/interface/modals-and-states.md:30
- B59 agrees: Logical properties required. docs/standards/ui-bans.md:56
- B60 agrees: Feedback within 50 ms, stricter than 100.
  docs/standards/ui-bans.md:89
- B61 agrees: No hover-only meaning. docs/standards/skill-matrix-web.md:393;
  docs/standards/ui-bans-3.md:341
- B62 agrees: tabular-nums. docs/standards/ui-bans.md:60
- B63 agrees: Faint hairline dividers. docs/standards/ui-bans.md:22
- B64 agrees: Spacing on a 4 or 8 grid. docs/standards/skill-matrix-web.md:100
- B65 agrees in part: Helpful 404; search on it not stated.
  skills/web-developer/frameworks/structured-data-redirects.md:93

## B4 Accessibility (B66-B85)

agrees 16, in part 3, conflicts 1, silent 0

- B66 agrees: lang and dir gate. skills/web-blocks/placeable.md:84
- B67 conflicts: C1: 4.5:1 taught, but 4sd 30% metadata is about 2.5:1.
  skills/web-developer/frameworks/accessibility-aa.md:45;
  docs/standards/ui-bans.md:53
- B68 agrees in part: Status dot with text; no general rule.
  docs/standards/ui-bans.md:42
- B69 agrees: Alt rules. docs/standards/ui-bans-3.md:337
- B70 agrees: Keyboard walk. docs/standards/automated-review.md:100
- B71 agrees: Focus ring. docs/standards/judge-standards.md:59
- B72 agrees: Skip link first. docs/standards/judge-standards.md:44
- B73 agrees: Reading order equals tree order.
  docs/standards/automated-review.md:101
- B74 agrees: Visible label, not placeholder only.
  docs/standards/judge-standards.md:61
- B75 agrees: aria-describedby on errors.
  skills/design-foundations/phone/forms-and-keyboards.md:45
- B76 agrees: Status text in a polite live region.
  skills/web-developer/playbooks/forms-crm-whatsapp.md:44
- B77 agrees in part: Focus moves in; return not stated.
  skills/cro-specialist/frameworks/prompts-and-overlays.md:72
- B78 agrees: Real buttons and links.
  skills/web-developer/frameworks/frontend-feasibility.md:13
- B79 agrees: Descriptive anchors. skills/web-blocks/placeable.md:89
- B80 agrees: Reduced motion.
  skills/web-developer/frameworks/accessibility-aa.md:66
- B81 agrees: 200% zoom.
  skills/web-developer/frameworks/accessibility-aa.md:72
- B82 agrees in part: Captions and transcript for video.
  skills/web-developer/frameworks/video-led-pages.md:22
- B83 agrees: Pause control on every moving video.
  skills/web-developer/frameworks/video-led-pages.md:47
- B84 agrees: aria-expanded on menus.
  skills/design-foundations/interface/navigation-cards-tables.md:62
- B85 agrees: Decorative gets aria-hidden.
  skills/web-developer/frameworks/media-and-fonts.md:49

## B5 Forms (B86-B100)

agrees 6, in part 3, conflicts 0, silent 6

- B86 agrees: email, tel, inputmode.
  skills/cro-specialist/frameworks/form-design-evidence.md:31
- B87 agrees: autocomplete.
  skills/cro-specialist/frameworks/form-design-evidence.md:31
- B88 agrees in part: Zod schema named for CMS entries; client and server
  sharing not stated. skills/web-developer/library/f4/astro-and-svelte.md:34
- B89 agrees: Validate on leaving the field. docs/standards/app-design.md:71
- B90 agrees: Disable pay while the call runs. skills/ecommerce/checkout.md:55
- B91 agrees: Keep what the user typed.
  skills/cro-specialist/frameworks/form-design-evidence.md:59
- B92 silent: Not covered. (searched: first (invalid|error) field)
- B93 silent: Not covered. (searched: trim(s|med)? (leading|whitespace))
- B94 silent: Not covered. (searched: otp.{0,30}(paste|auto))
- B95 silent: Not covered. (searched: show.{0,10}password)
- B96 agrees: Honeypot and Turnstile.
  skills/web-developer/frameworks/form-spam-controls.md:13
- B97 agrees in part: Unsaved work kept after a timeout; leave warning not
  stated. docs/standards/ui-bans-3.md:346
- B98 agrees in part: UAE +971 mobile checked; date input not stated.
  skills/ecommerce/checkout.md:27
- B99 silent: Not covered. (searched: character (count|counter))
- B100 silent: Not covered. (searched: resum(e|able) (the )?(form|multi))
