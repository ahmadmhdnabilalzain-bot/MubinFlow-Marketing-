# Running log (web-developer agent, MubinFlow - Marketing site)

Times are the sandbox clock; where a step has no commit they are
approximate. Format: time, step, pack file that told me to, judgement.

- 17:58 Read CLAUDE.md, agent.md, SKILL.md. Pack router. Judgement:
  the agent file is 1,034 lines and its instructions start at 676.
- 17:59 `npm ci` failed (no package-lock; repo uses pnpm). Judgement:
  used `pnpm install --frozen-lockfile`. Brief said npm; it was wrong.
- 18:00 Read brief-to-build, hero-first, eight-widths, bilingual-rtl,
  present-design-decisions, website-standard, build-choice,
  studied-sites, scene-fallbacks (skills/web-developer).
  Judgement: skimmed core-web-vitals, pre-launch-qa, no-dead-ends and
  ux-architecture by heading; full read still owed at QA.
- 18:01 Read the platform repo tokens, motion, wordmark files.
- 18:02 Lead changed the brief: separate project `site/`, no apps/web.
  No apps/web change had been made. Nothing to revert.
- 18:03 01-intake.md (brief-to-build step 1: gaps with defaults).
  Pushed. Judgement: tables break the 80-column rule; used lists.
- 18:03 02-research.md (step 2: field, studied pieces, benchmark
  sentence). Pushed. Judgement: awesome-design-md not opened; said so.
- 18:05 03-routes.md (steps 3 and 4: default struck, ten directions,
  three routes, choice, material sheet, tokens). Pushed. Judgement:
  Route A chosen on the pack's own criteria; owner's "3D" weighed,
  met with CSS perspective only (scene ladder, lightest route).
- 18:06 Stack: static Node build, no framework (build-choice rule 2).
- 18:07 Built all pages in both languages by mistake of order: I had
  gone past the hero before the lead's hero-first instruction
  arrived. Judgement: kept the full build outside git (a local
  backup), committed only the hero, and logged this. The pack says no
  second section until the cold review is on file (hero-first 7).
- 18:12 Looked at the hero at 375 and 1440: back cards cluttered,
  Approve button wrapped on phone, stack below the fold on phone.
  Fixed: opaque back cards, button swaps label in place, phone
  offsets tighter, hero padding smaller. (hero-first step 1 and 3.)
- 18:14 Captured the hero at eight widths, both languages, end state,
  plus a mid-animation frame at 375 and 1280, into
  docs/site-design/screens/hero/. Overflow zero at all sixteen.
- 18:15 Stopped, per the lead. Not done: cold review, eight-width
  whole-page set, Lighthouse, QA rows, 04-decisions.md.
- 18:40 Cold review: FIX, 7 items, all addressed. Judgement calls:
  phone order is headline, action, picture, then the explaining line
  (visual order only; the action stays early in tab order); the
  wordmark and the sector name stack on phones so the sector never
  drops; the front card drops its body line below 600 px to keep the
  Approve button on the first phone screen; the empty band under the
  hero in the pictures was the capture, so pictures are cropped to the
  hero; the approval payoff is a status chip, an outline and a small
  lift, all CSS, no script. "See the prices" still points at a page
  that does not exist yet (hero stage).
- 19:30 Full site restored and built: seven pages per language and a
  chooser. Polish list done; owner decisions 4ih, 4ii, 4ik applied
  (footer line copied by script, VAT beside prices, family list,
  tagline chosen and logged).
- 20:10 Checks: axe 0, text 13 px and AA, no overflow, Lighthouse
  home phone run. Sign-up and sign-in now one setting each (4il).
- 20:20 Captured all pages at eight widths in both languages
  (JPEG to keep the folder small). Pushed; stopped for review.
- 21:10 Round two after review: content, conversion, Arabic and search
  plumbing done; 3D hero and below-hero composition left to the winning
  concept; sections are mount points. VAT removed (4io); SEO and GEO
  naming (4ip). Re-ran the checks and recaptured all pages.
- 21:40 Screens: 1280 saved at 1024 wide, 1440 and 1920 at 960
  wide, to keep the folder under 10 MB.
