# Web 200 audit, side pool: the website pool against both lists

Brief w-web200, side pool, LEDGER 4xn. Read-only: nothing measured, no code
changed. Written 2026-12-21. The two lists are in
docs/briefs/attachments/web-200.md (1-200) and web-200b.md (B1-B155, the lists
hold 155 build points, not 200).

What was read: the website segment of the pool (org/knowledge-pool.json:
skills/web-developer, web-library, website-guide, web-blocks, seo-specialist,
design-foundations, motion-design, ecommerce, cro-specialist, compliance), the
standards in docs/standards, and the owner rules in LEDGER.md. Silent means a
search of that corpus found no rule; the search is printed beside the point.

Detail rows, grouped by the ten sections of each list:

- docs/verification/web200-pool-1.md: points 1-75 (performance, security, SEO)
- docs/verification/web200-pool-2.md: points 76-135 (accessibility,
  infrastructure, frontend)
- docs/verification/web200-pool-3.md: points 136-200 (backend to DevOps)
- docs/verification/web200-pool-b1.md: B1-B45
- docs/verification/web200-pool-b2.md: B46-B100
- docs/verification/web200-pool-b3.md: B101-B155

## Counts

```
list      agrees  in part  conflicts  silent  total
1-200        114       44          5      37    200
B1-B155       90       33          8      24    155
both         204       77         13      61    355
```

Ten conflicts (C1 to C10) cover the 13 conflict rows. "Agrees in part" counts
a point the pool teaches half of; add it to agrees for a count of 281 agreeing
with the lists (79%). Silent points are over half backend, infrastructure and
DevOps: they belong to our own app and servers (side platform), not to the
sites the service builds.

Per section (agrees / in part / conflicts / silent):

```
1 Performance (1-25)                          18   3   2   2
2 Security and privacy (26-50)                15   5   0   5
3 Technical SEO (51-75)                       23   2   0   0
4 Accessibility (76-95)                       15   3   2   0
5 Infrastructure (96-115)                      6   4   1   9
6 Frontend (116-135)                          12   7   0   1
7 Backend and APIs (136-155)                   7   1   0  12
8 Analytics and observability (156-170)        6   6   0   3
9 Forms, auth, commerce (171-185)              8   7   0   0
10 DevOps and quality (186-200)                4   6   0   5
B1 Setup and architecture (B1-B20)             9   6   1   4
B2 Web vitals and assets (B21-B45)            13   6   4   2
B3 UI and layout (B46-B65)                    14   4   1   1
B4 Accessibility (B66-B85)                    16   3   1   0
B5 Forms (B86-B100)                            6   3   0   6
B6 SEO and sharing (B101-B115)                13   2   0   0
B7 Security (B116-B130)                       10   1   1   3
B8 Backend (B131-B145)                         6   2   0   7
B9 Testing and observability (B146-B155)       3   6   0   1
```

## Conflicts, both sides quoted, with a recommendation

### C1 Text contrast: the 4sd opacity steps against 4.5:1

Points: 78, B67.

- Pool (owner rule 4sd): docs/standards/ui-bans.md:53: "white for primary
  display, 50% for labels, 30% for metadata."
- Pool (owner rule 4sd): docs/standards/ui-bans.md:98: "the site's text
  colour: hairlines at about 6%, and the 95/50/30"
- Pool (our bar): skills/web-developer/frameworks/accessibility-aa.md:45:
  "Contrast**: text 4.5:1, large text 3:1; UI components and icons 3:1"
- Pool (our bar): docs/standards/skill-matrix-web.md:118: "reachable and
  visible on focus; contrast 4.5:1 text."
- Measured with the WCAG formula: paper #F4F6F8 on #0B0D10 gives 16.1:1 at
  95%, 5.0:1 at 50% and 2.5:1 at 30%. On a light client site, with the site
  text colour on paper, the same steps give 3.3:1 at 50% and 1.9:1 at 30%, so
  even the label step fails there (ui-bans.md says the 95/50/30 steps hold on
  light sites).
- List wins for any text a visitor must read. Our own matrix already fails a
  page under 4.5:1 (W04 pass line). Recommend: metadata at 55% or more on dark
  (5.9:1) and 60% or more of ink on light (4.5:1); labels 60% on light; keep
  30% only for marks that carry no information. The 6% hairline is for row
  dividers; field borders need 3:1 (B67), which the app already treats as the
  "strong" ring.
- Needs the owner: 4sd is the owner words kept as given. Size S in the rule
  text, M to add a check to the site QA gate.

### C2 Touch targets: 24 px floor against 44 px

Points: 93, B51.

- Pool (frameworks): skills/web-developer/frameworks/accessibility-aa.md:59:
  "Target size**: pointer targets at least 24 by 24 CSS px, or spaced"
- Pool (frameworks):
  skills/web-developer/frameworks/design-system-and-tokens.md:70: "Target size
  at least 24 by 24 CSS px (WCAG 2.2 AA), 44 px for the"
- Pool (standards): docs/standards/ui-bans-3.md:257: "Never make tap targets
  smaller than 44x44px on mobile interfaces."
- Pool (standards): docs/standards/skill-matrix-web.md:397: "Pass line: every
  target at least 44 px; no horizontal scroll at 360 px; LCP"
- The list (44 x 44, 8 px apart) and 4sd item 133 agree; two web-developer
  frameworks stop at the WCAG 2.2 minimum of 24 px and ask for 44 px only on
  the main button. The 8 px gap is stated nowhere.
- List wins. Recommend: 44 px for every target on a phone, 24 px named as the
  WCAG floor only, and an 8 px gap added to accessibility-aa.md and
  design-system-and-tokens.md. Size S.

### C3 DOM size: no number against 1,500 nodes

Points: 24, B30.

- Pool: skills/web-developer/frameworks/scroll-and-frame-budgets.md:155:
  "Measure first; no fixed node count is official. [judgment]"
- The list asks for under 1,500 nodes and virtualised long lists; the pool
  teaches "measure first" and gives virtualise and content-visibility.
- List wins as a house budget labelled [judgment], added to the budget table
  and to the site QA gate (a count on the built page). Size S for the text, M
  for the gate.

### C4 Fonts: two weights, four weights, two to three weights

Points: B27.

- Pool: skills/web-developer/frameworks/media-and-fonts.md:126: "Limit to two
  weights: regular (400) and bold (600 or 700). Every"
- Pool: skills/design-foundations/type/hierarchy-and-numerals.md:20: "Four
  weights at most on a page; two families at most. [judgment]"
- Pool: skills/design-foundations/type/variable-fonts-and-loading.md:38:
  "Budget: at most two families and 150 KB of WOFF2 on the first view of a"
- Pool: skills/web-developer/frameworks/performance-budget.md:49: "| Fonts |
  60 KB | 100 KB |"
- The pool contradicts itself (two weights, four weights); 4sd forbids
  equal-weight text, which two weights plus its opacity steps can meet. The
  byte caps differ too: 60 KB on the landing budget row, 150 KB for a
  bilingual first view.
- List wins: two families, up to three weights. Fix hierarchy-and-numerals.md
  from four to three and the media-and-fonts line from two to three. State the
  byte caps as 60 KB Latin only and 150 KB with Arabic. Size S.

### C5 Named fonts against self-hosted WOFF2

Points: B26 (touches 19).

- Pool (owner rule 4sd): docs/standards/ui-bans.md:49: "SF Pro Display for
  English and IBM Plex Sans Arabic / SF Arabic"
- Pool (taught): skills/web-developer/frameworks/media-and-fonts.md:128:
  "Self-host the font files (fewer origins) with long Cache-Control"
- Pool (taught): skills/design-foundations/fonts/catalogue-latin-sans.md:19:
  "Inter** · Rasmus Andersson · OFL 1.1 [S3]"
- Pool (taught): skills/design-foundations/fonts/catalogue-arabic-sans.md:54:
  "IBM Plex Sans Arabic** · Mike Abbink, Bold Monday and others · OFL 1.1
  [S3]"
- 4sd names SF Pro Display and SF Arabic. They are Apple system faces; the
  pool has no line on their web licence, and as far as I know they are not
  offered for self-hosting. Inter and IBM Plex Sans Arabic are OFL 1.1 in our
  own catalogue, so they can be self-hosted.
- Pool and list win technically. Self-host Inter (display cut) and IBM Plex
  Sans Arabic; reach SF only through the system stack on Apple devices
  (-apple-system), which keeps the 4sd ban on Arial and Roboto intact. Needs a
  lead ruling; size S.

### C6 Animate only transform and opacity

Points: B33.

- Pool: skills/motion-design/catalogue/choosing.md:71: "Animate transform and
  opacity first; they avoid layout and paint [S918]."
- Pool: skills/web-developer/frameworks/scroll-and-frame-budgets.md:159:
  "Filters**: animated filter and backdrop-filter only on small"
- Pool: skills/motion-design/catalogue/vendor-reads.md:51: "Skeleton shimmer:
  gradient, background-position, reduced-motion query:"
- Pool (agrees):
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:42: "margin
  force layout every frame; stay on transform and"
- The frame-budget framework agrees with the list; the motion catalogue is
  looser ("first", filters on small surfaces, background-position shimmers)
  and 4sd asks for spring layout transitions.
- List wins as the default and as a check on every built block; keep the pool
  exception rule (user value, measured cost, fallback) for the rest. Size S to
  word, M to check in the block runtime.

### C7 DNSSEC on a .ae domain

Points: 98.

- Pool: skills/web-developer/playbooks/domains-dns-hosting.md:99: "DNSSEC**:
  IANA's record for .ae (updated 2021) showed no secure"
- The list wants DNSSEC; the pool says the IANA record for .ae showed no
  secure delegation and not to enable it without checking the registrar.
- Pool wins for .ae until the registrar confirms; enable it on other domains.
  No effect on a 23 December launch. Size S.

### C8 Security headers: frame options and CSP strength

Points: B121 (touches 29).

- Pool: skills/web-developer/frameworks/security-basics.md:44: "CSP: send it
  as a header, not a meta tag, because frame-ancestors"
- Pool: skills/web-developer/frameworks/security-basics.md:57: "a looser
  policy with a named allowlist is better than none."
- The list names X-Frame-Options DENY and an enforced CSP; the pool prefers
  frame-ancestors and allows a looser allowlist policy where tag managers
  break a nonce policy, report-only first.
- Split by site: sites we build have no third-party tags, so enforce a strict
  CSP and send both frame-ancestors none and X-Frame-Options DENY (cheap,
  covers old browsers). Client sites keep the pool path. Size S; the header
  check itself is not built (matrix W27, size S to M).

### C9 File length

Points: B7.

- Pool and repo: docs/standards/knowledge-pack.md:38: "Every file is Markdown,
  UTF-8, at most 300 lines (SKILL.md at most"
- The list says about 250 lines; the repository says 300 (SKILL.md 250).
- Ours wins for repository files; for generated site source use 250 in the
  site QA gate if the lead wants the list met. Size S. Five generated
  web-blocks files are over 300 lines (enums.md 529); check-lines passes.

### C10 Preloader against first paint

Points: 5 (touches 1, 25).

- Pool (bend rule):
  skills/web-developer/frameworks/never-ship-may-bend.md:109: "No loader.**
  Bend when the wait carries the story and can be"
- Pool (bend rule): skills/web-developer/frameworks/premium-brand-sites.md:71:
  "monet-100.md: the loader is the story (a count to 100). Take:"
- Pool (ban): docs/standards/ui-bans-3.md:223: "Never use full-screen
  preloader curtains that delay access to content"
- Pool (ban): skills/website-guide/master-guide-2.md:141: "### G36. No
  preloader curtain"
- The list has no number for first contentful paint, but a curtain holds the
  first paint, and the pool allows one in a framework while a ban and the
  master guide forbid it.
- Ban wins (4sh item 117, G36). Delete the "No loader" bend line and the
  count-to-100 take, or restate them as a skippable loader that never gates
  the first paint. Size S.

## Conflicts inside the pool (found while grading)

- Block budgets against the page budget. skills/web-blocks/placeable.md:26:
  "Budgets are gzip bytes of the one runtime the page loads; place few".
  Blocks run to 82.5 KB gzip skills/web-blocks/placeable.md:319:
  "skills/web-blocks/enums.md#scene-sequence>. Budget: 82.5 KB gzip. RTL:
  yes.", against skills/web-developer/frameworks/performance-budget.md:44: "|
  JavaScript, initial (compressed) | 100 KB | 300 KB |". Budgets are per
  block, so a page of blocks has no cap. Recommend the performance budget
  wins: add a page-sum gate to the site QA gate (size M).
- Plain model file. skills/web-blocks/placeable.md:113: "ar-viewer: A model
  viewer with a poster and an AR button only where the device" says a plain
  .glb with no Draco, meshopt or KTX2 and about 200 KB gzip, while
  skills/web-developer/frameworks/3d-asset-rules.md:19: "Compress geometry
  with Draco or meshopt**, not both on one mesh." asks for compression.
  Recommend keeping the exception, naming it in 3d-asset-rules.md, and
  counting its bytes in the page budget (size S).
- Click depth. skills/web-blocks/placeable.md:50: "click-depth (item 12):
  every page within 2 clicks" (2 clicks) against
  docs/standards/skill-matrix-web.md:676: "Pass line: every page within 3
  clicks; one job per page; no dead end.". Stricter is fine for the list (3);
  align the matrix to 2 (size S).
- Line measure. skills/design-foundations/experience/senior-page-review.md:24:
  "Body at least 16 px on a phone [S65]; measure 45 to 90 characters" against
  skills/web-developer/frameworks/html-css-foundations.md:84: "max-width for
  content measure (about 60 to 75 characters)." and 65ch in LEDGER.md.
  Recommend 65 to 75 for Latin everywhere (size S).
- Accessibility wording. docs/standards/skill-matrix-web.md:111: "Mastery:
  WCAG 2.2 AA met by construction: contrast, focus, names, keyboard" and
  docs/standards/app-design.md:28: "data-theme="dark". Every text pair reaches
  WCAG AA, and the token" read as claims, against the rule of no compliance
  claim and skills/compliance/digital-accessibility.md:55: "Report conformance
  by criterion and page, never as "WCAG compliant" or". Recommend "built to
  the WCAG 2.2 AA criteria, reported by criterion" so no delivered copy can
  borrow the phrase (size S).

## Other rules weighed

- UAE only (4fq): no foreign law appears in the website rules. Point 48 and 49
  map to the UAE personal data law, Federal Decree-Law 45 of 2021, with the
  DIFC rule as the nearest written banner standard
  (skills/web-developer/frameworks/consent-and-trust-design.md:15: "The UAE
  federal personal data law (Federal Decree-Law 45 of 2021)"). The lists name
  no foreign law. Nothing to change.
- No compliance claim: the pool states it
  (skills/web-developer/frameworks/never-ship-may-bend.md:34: "A claim of
  certification, compliance or regulator approval"). The only drift is the
  accessibility wording in the pool-internal list above. "PCI-related" in
  build-choice.md is a duty note, not a claim.
- No prices (4ro, the price list waits): no conflict.
  skills/website-guide/minimum-bar.md:49: "new business proves itself with
  real specifics instead (fixed" tells a new client to prove itself with
  specifics, a client-side line, not our price list. I wrote no price.
- Design bans (4sd): C1, C5 and C6 are the only clashes with the lists; the
  bans for cards, gradients, icons and spring motion do not touch a list
  point.
- Cinematic, 3D and motion work: the pool already holds it to the limits. The
  poster must be the LCP element
  (skills/web-developer/frameworks/performance-budget.md:125: "page is judged
  on the same three vitals: the poster must be the LCP"); a 3D page breaks the
  budget in one named place; every heavy block has a fallback rung
  (skills/web-developer/frameworks/scroll-and-frame-budgets.md:12: "when no
  scroll frame runs long. A heavy feature ships only with a"). The risk is the
  missing page-level cap above, not the teaching.

## Silent points worth teaching before Wednesday 23 December

Ranked by risk to a built site. Each fix is one added rule in an existing
file, size S, unless marked.
- B127 noopener and noreferrer on target blank: a one-line rule and a QA gate
  item.
- 27, 46, 47 TLS version, directory listing and server version headers: host
  settings; add to security-basics.md and the hosting handover.
- B129 and 177 generic login and reset errors, B118/36 parameterised queries:
  only matter if a site has accounts; add two lines to library/f4/auth.md.
- B92 to B95, B99 form details (focus the first error, trim, OTP, show
  password, counters): add to form-design-evidence.md.
- B54 line-clamp, B39 parallel fetching, B2/B8/B9/B10 code layout and error
  boundaries: only if the service ships app-like sites; M.
- 125, 130, 161 to 163 debounce, error boundaries, source maps, APM: our
  platform side more than client sites.
- 136 to 142, 150 to 155 and 186, 194 to 196, 200 backend and DevOps: belong
  to side platform; the pool need not teach them for static sites.
