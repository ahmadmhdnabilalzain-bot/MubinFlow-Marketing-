# Fix wave after exam 2: shared packs

ROLE: WORKER briefs. Units F1 to F8 in this file own shared packs;
units A1 onward in `u-fix-e2-agents.md` own one agent pack each. A
worker does one unit. File sets do not overlap. Base branch:
`claude/adoring-franklin-htqrwx`. Push only to the branch named in
the session prompt. Open no pull request.

## Rules for every unit (shared and agent)

1. Read `CLAUDE.md`, `docs/standards/` and the `SKILL.md` of every
   pack you edit before you write.
2. All knowledge goes in the packs (LEDGER 4gw): a fact an agent may
   need is written into the pack, with its number, limit, date or
   default, not left as "check the live page". The bar (4gt): no
   human specialist knows the topic better.
3. UAE only (4fq): no other country's law, calendar, regulator,
   market, prices or dialect. Vendor facts are written for a UAE
   client, never as lists of other countries. A technical standard is
   not a market and may stay.
4. British spelling. No claim of compliance, certification or
   regulator acceptance. Lines at most 80 characters; files under
   about 300 lines (split into a linked file rather than overflow);
   SKILL.md at most 250 lines.
5. Every new or changed fact cites a primary source opened today
   (vendor docs, the official gazette or authority, the standard
   itself) as `[Sn]` in that pack's `sources.md`, with url, retrieved
   date and what it supports. Use numbers only in your unit's range.
   Where a primary source cannot be read today, say so in the pack
   and in your report; never write a figure from memory.
6. A fact must be findable: put it where an agent loading the pack
   will read it (the topic file the SKILL.md router points to, near
   the top), and add a router line in SKILL.md when you add a file.
   Long files are read only to about line 120: put limits, defaults
   and rules before worked examples.
7. Never drop knowledge: text you move or merge keeps every fact,
   rule, trap and example.
8. Do not edit `org/`, `agents/`, `evals/` other than your own
   pack's evals, or any pack another unit owns. If your topic needs
   a change there, list it in your report. Do not run the agent
   generator; `gen:chka` (agent files up to date) may fail after your
   change: that is expected, the lead regenerates.
9. Checks before you report: `node tools/check-lines.mjs`,
   `node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
   `node --test tools/*.test.mjs` and
   `node --test skills/*/scripts/*.test.mjs`. Failures that also fail
   on the untouched base may stay; say which.
10. Do not commit `package-lock.json` or files outside your set.
11. Time limit 150 minutes. Commit and push as you go. Report to the
    lead session `session_01CnH9wt6XhAcUhHV3HNiWX3` with
    send_message: branch and tip, files changed, each topic done or
    not (and why), checks with their last lines, sources you could
    not read, and anything this brief got wrong.

## F1: organic platform facts (skills/platform-specs except ads/; S30000+)

- Instagram caption add-ons (polls and comment prompts): which
  surfaces carry them, default duration, one per media, number of
  options. How a Story shows its caption. A chosen cover image takes
  precedence over a frame offset. Reword any line saying "no poll
  stickers" so it cannot be read as "no polls at all".
- YouTube Shorts: rules for Shorts longer than one minute that carry
  a content claim; library music length limits by Short length; the
  approved-music route. YouTube upload: colour-space handling of
  non-standard SDR, and the audio layout when a file has stereo and
  5.1 tracks.
- Delivery specs carry a destination-specific GOP (keyframe
  interval) per platform; state it in every delivery spec table.
- Video platform upload APIs: thumbnail and caption file caps, the
  default privacy of an upload, what an unverified API project can
  and cannot publish.
- X API: recent-search operators (including engagement thresholds),
  whether reposts match keyword search, how filtered stream matches
  long posts, trend alerts from the activity API, current pricing and
  any free credit.
- WhatsApp templates: limited-time-offer template parts (header,
  footer, text and code lengths, expiry, time to live), the wait
  after a per-user marketing limit, and the category given to a
  template that is unclear or holds only variables.
- Files: `skills/platform-specs/**` except `skills/platform-specs/
  ads/**`.

## F2: paid platform facts (skills/platform-specs/ads; S30200+)

- Meta ads: image and video sizes per placement, including the two
  valid 9:16 sizes and which to export for which placement; safe
  zones; primary text and headline lengths for Stories and Reels;
  write the rule "fit the shortest and the longest placement".
- Meta delivery: cost-per-result goal minimums, account and campaign
  spending limit rules, Marketing API reporting limits and rate
  rules for 2025 to 2026.
- Google search ads: correct the pinning guidance. Text pinned to
  headline position 2 may not show; text that must show belongs in
  headline 1 or description 1; several assets may share a position.
  Fix every file in `skills/` that teaches otherwise (grep `pin`;
  includes `copywriter` and `ppc-specialist` files): only those lines.
- Google bidding edge cases: target return on ad spend on Display
  history needs, device adjustments under target cost per action,
  experiment audience minimums.
- LinkedIn and TikTok ads: lead-form limits, audience minimums,
  tracking macros, learning-phase budget-raise rules, Spark Ads.
- Files: `skills/platform-specs/ads/**`, its rows in
  `skills/platform-specs/sources.md` (append only, your range), and
  the pinning lines in other packs.

## F3: FFmpeg (skills/ffmpeg; S30400+)

- Remove or correct the `-vendor apl0` advice (read the FFmpeg docs
  today; state what the flag does and does not change).
- ProRes: target data rates per flavour and frame rate, including
  25p, as a table; a worked storage budget; check a file's reported
  bitrate against its flavour.
- Edit lists: what `-ignore_editlist` and stream copy do to the start
  offset, and the pairing with `-bf 0`.
- loudnorm: when it falls back to dynamic mode; the largest linear
  gain it can apply under a true-peak ceiling. The `fps` filter
  versus `-r`, with the frame-count difference.
- drawtext and Arabic: which libraries the build needs for shaping
  and for bidirectional text (libharfbuzz, libfribidi, text_shaping);
  correct any file that says otherwise.
- acrossfade and other filter defaults an editor relies on: write the
  defaults in the file.
- Files: `skills/ffmpeg/**`.

## F4: UAE tax and invoices (S30600+)

- VAT, with Federal Decree-Law and Executive Regulation article
  numbers: registration threshold (which supplies count), date of
  supply, return and payment deadline, zero-rating where the
  recipient has a branch in the State, wholly zero-rated suppliers,
  simplified tax invoice, tax credit note timing and contents.
- Small Business Relief: verify the end date on the primary source
  and correct every pack that states it (grep `2029` and `Small
  Business Relief` in `skills/`): only those lines.
- Reverse charge and self-invoicing, including the relief from
  1 January 2026; accrual of a held supplier invoice; e-invoicing
  timeline and the agency's duties.
- Tax invoice particulars, summary invoices, the rule that e-invoice
  issuers use full tax invoices, current administrative penalties.
- Corporate tax facts an agency owner needs, where missing.
- Files (F6 owns the rest of `uae-market`):
  `skills/compliance/vat-filing-and-reverse-charge.md`,
  `skills/compliance/e-invoicing-agency-invoices.md`, new
  `skills/compliance/vat-*.md` files, `skills/managing-director/
  library/g12/**`, `skills/managing-director/uae.md`, the Small
  Business Relief lines elsewhere, and rows you add to
  `skills/compliance/sources.md` and `skills/managing-director/
  sources.md` (append only, your range).

## F5: UAE law for marketing (S30800+)

- Marketing SMS and calls: sender rules, opt-out, permitted sending
  window, registration of sender IDs.
- Copyright and related rights: performers' and phonogram producers'
  rights, including making available; what a music or voice licence
  must cover.
- Trade marks: the office, fees, publication, opposition window,
  decision periods, fines.
- Minors and capacity: age of full capacity, parental permission,
  the social media age rule and its date.
- C2PA clause numbers, action labels, disclosure, ingestion and
  other assertion labels; the full IPTC source type list including
  composite and retired terms.
- Content provenance: C2PA manifests (hard and soft binding, update
  manifests and their actions) and IPTC digital source types,
  including text typeset by a person over a generated image.
- Central bank rules on operational risk and outsourcing that bind
  insurers and banks as agency clients: notice periods, effective
  date, circular number, board review, change notification.
- Files: `skills/compliance/**` except the F4 files; append-only
  rows in `skills/compliance/sources.md` in your range.

## F6: UAE formats and the dirham sign (S31000+)

- The dirham sign: code point, size against text, position, spacing,
  "a symbol, not a logo", Central Bank usage rules, font support.
- UAE Design System: fonts, weights, tokens, layout grid, the review
  indicator; dates, phone numbers (display pattern versus E.164),
  country-code fields, print footers.
- Files: `skills/uae-market/**`, `skills/design-foundations/**`,
  except the Small Business Relief lines (F4 owns them).

## F7: email authentication and deliverability (S31200+)

This unit also does the crm-email-specialist agent unit.
- DMARC as currently specified (no `pct` staging); strict versus
  relaxed alignment and when strict is right; discovery and its DNS
  query limit; BIMI with SVG Tiny PS, its DMARC enforcement need and
  subdomain policy; mailbox-provider bulk-sender rules and their SMTP
  rejection codes; DNS order for authentication.
- DMARC staged rollout durations and the testing tag, SPF scope,
  current aggregate and failure report formats and the report
  override rule.
- crm-email-specialist depth: CRM batch upsert identifiers, bulk
  thresholds, list-triggered flows and manual adds, wait steps, wait
  after a bulk import, cost of a short last page, address
  normalisation (dots only for the free-mail provider that ignores
  them), a send carried past a blocked weekday window, double opt-in
  pending state.
- Files: `skills/crm-email-specialist/**`, `evals/crm-email-
  specialist/**`, `skills/client-onboarding/frameworks/
  setup-domain-email.md`, `skills/client-onboarding/scripts/
  dns-auth-check*.mjs`, and the BIMI file in `skills/logo-designer`
  (grep `BIMI`).

## F8: measurement (skills/measurement, skills/google-data; S31400+)

This unit also does the marketing-analyst agent unit.
- GA4: default channel group rules in full (including the shopping
  campaign-name rule, mobile push, AI-assistant referrals), key-event
  name length, on-demand query caps, engaged-session exclusions,
  report start dates for new dimensions.
- Offline and server-side event import: time limits, labels,
  validation; dashboard card caps; Business Profile metrics window.
- Google Ads conversion upload and adjustment: identifier precedence,
  time limits, retraction and restatement, the newer upload route,
  its errors and dates. Consent mode redaction.
- Engaged-view and engagement definitions per tool (analytics
  versus ad platform); the published gap between platform and
  analytics counts; scheduled report delivery rules; Search Console
  API parameters (branded split, AI features, Lens, device filter,
  platform property); dated history of conversion and attribution
  changes in the ad APIs.
- Lift studies and reach: metric lists, cross-campaign deduplicated
  reach, frequency metrics; Meridian calibration API names.
- Files: `skills/measurement/**`, `skills/google-data/**`,
  `skills/marketing-analyst/**`, `evals/marketing-analyst/**`.
