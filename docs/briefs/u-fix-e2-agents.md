# Fix wave after exam 2: agent packs

ROLE: WORKER briefs. Read the "Rules for every unit" in
`docs/briefs/u-fix-e2.md` first: they bind these units too. Each unit
owns `skills/<agent>/**` and `evals/<agent>/**` for the agents it
names, and nothing else. Shared facts are being added by units F1 to
F8 at the same time: where your topic is theirs, add a link from the
right file in your pack to the shared file named below (the file may
not exist yet: link to the pack's `SKILL.md` and name the topic), and
do not write the shared fact into your pack.

For every agent unit, also:

- A method rule is written as a numbered check in the playbook or
  checklist the agent uses for that kind of job, with a short worked
  case, so the agent meets it while working, not only in a
  framework.
- Read the agent's `SKILL.md` router: every topic below must be
  reachable from it in one step.
- Source numbers: the range named for your unit.

## A1: logo-designer and creative-director (S32000+)

- logo-designer: a check plan in every deliverable (what will be
  checked, how, against which file); link trade mark filing to the
  compliance pack (F5) and BIMI to the CRM email pack (F7).
- creative-director: short-form loudness: the short-term loudness
  tolerance and when it applies (link film-editor's loudness
  file); WCAG-EM evaluation steps; the render options of the video
  code tools the studio uses (Remotion), for review of a render
  plan; link content provenance (F5) and the dirham sign and UAE
  Design System (F6).

## A2: arabic-editor (S32200+)

- Arabic timed text: reading speed for adults and for children from
  the streaming partner's Arabic style guide, line length, two-line
  rules, right-to-left handling in each timed-text format, numbers
  in mixed lines (Arabic and European number classes in the bidi
  algorithm).
- Pronunciation lexicons for voice-over (format, method), foreign
  abbreviations, normalisation checks before release.
- Link marketing SMS rules (F5).

## A3: social-media-manager (S32400+)

- Comment permissions on media owned by two accounts (collaboration
  posts): who can read, hide, delete; what hiding your own comment
  does.
- Live broadcast comments: what can be done during and after a live;
  Messenger options outside the standard messaging window.
- Testing keyword filters: plurals, suffixes, exceptions, exact-match
  word lists; idempotency keys when an API retries a request.

## A4: seo-specialist (S32600+)

- Removed pages: when to keep a page live with `noindex` rather than
  a 404 or redirect. Client notice periods run in parallel from day
  one. Crawl sizing for client-rendered sites. Opening hours past
  midnight in structured data. What the URL inspection API can and
  cannot do. Search Console's translated-result languages. Impression
  share floors. Link video upload API facts (F1).

## A5: performance-lead and ppc-specialist (S32800+)

- performance-lead method: evaluation window by buying cycle; how to
  report over-delivery; blocking issue versus a note in a build
  review; contribution comparison across channels; consent mode
  effects on reported conversions. Link measurement (F8) and paid
  platform facts (F2) from the playbooks that need them.
- ppc-specialist method: apply a documented platform limit to the
  facts of the brief; use the client's stated figure over a default;
  marginal cost check; a contract's match-type ban.
- Leave the pinning lines to F2.

## A6: cro-specialist (S33000+)

- GrowthBook as now documented: safe rollouts, bandits, decision
  framework, holdouts, sample ratio mismatch check, ramp retry.
- Ratio metrics and the delta method; funnel exploration open versus
  closed; usability rounds within a participant cap. Link UAE price
  and form patterns (F6).

## A7: generation-specialist (S33200+)

- Runway API: failure families that must not be retried, refunds,
  what a failure code suffix tells you, causes of bad output, current
  credit rates per model.
- Method: before any command, read the tool's minimums and defaults
  (extension minimum length, crossfade default, headroom threshold,
  time limits as a safety stop, memory levers by least cost first).
- A provenance and disclosure step in the generation-plan playbook;
  per-model reference video length pre-flight. Link C2PA (F5).

## A8: gulf-reader (S33400+)

- Correct the rule for religious dates not yet announced: print the
  Gregorian date, or Hijri-only wording, never a table day.
- Current CLDR and Unicode release facts for UAE locales (week start,
  Islamic calendar era codes) and their history; Arabic NLP resource
  releases (camel-tools version, date, Python minimum) and corpus
  sizes. Build a Hijri string from one source only; normalisation is
  mechanical except for yeh: link arabic-editor's search rules.

## A9: graphic-designer (S33600+)

- Print: total ink limit for uncoated stock (verify on the printing
  standard read today); a print-review checklist. A bilingual
  deliverable spec states how the Arabic is built. Link Meta sizes (F2) and UAE
  formats (F6).

## A10: operations-manager (S33800+)

- Captioning and speech API errors the studio meets: spend caps,
  ramp limits, organisation limit status, request size.
- Digital identity assurance levels (current NIST SP 800-63
  revision as a technical standard) and the current cloud security
  questionnaire release with control counts, in the security
  library. Rules: preserve a log before scrubbing it; fix and test
  in a sandbox before re-running a job that reaches outside. Link
  the central bank rules (F5).

## A11: web-developer (S34000+)

- Site-platform limits: store API rate limits by plan, batch and
  scheduler defaults, query cost caps, CMS locale limits,
  localisation tiers, redirect caps, field caps, add-on arithmetic.
- 3D on the web in 2026: KHR mesh compression extensions and codec
  versions, texture formats (Basis modes, which to pick, non-colour
  textures), loader releases; correct the exporter image format
  advice.
- Method: rules per row and per breakpoint; code order versus prose.

## A12: film-producer (S34200+)

- Camera specs the studio rents: frame-rate maxima per format and
  media, licences, open gate and raw, shutter ceiling, operating
  temperature at high frame rates.
- Flicker: exposure as whole light-pulse periods and frame rate as
  pulse rate divided by an integer; PWM-driven fixtures.
- Storage budget worked from data rates (link F3). TLCI: link the
  colour-grading pack. Platform disclosure examples for paid partnerships.

## A13: logo-designer (S34400+)

- Current vCard property registry, print standard data sets (coated,
  uncoated, laminated, unknown), Office cloud fonts policy and
  minimum builds. Email-client support tables, dark mode and a
  right-to-left wrapper for signatures. Ghostscript PDF/X switches,
  colour strategies, transparency and page boxes. Word direction
  elements in the file format.

## A14: social-media-manager (S34600+)

- Google Trends surfaces: Trending now (exact match, predicted
  baseline), Explore (broad match), Top and Rising and their dates.
  Method at the edge of a rule: ride, adapt or drop; the client's
  ranking clause; UTC versus local time; an instrument change.
  Branded content product visibility. Link X API (F1).

## A15: project-manager (S34800+)

- Estimate at completion as a range by stage; earned-value
  credibility (to-complete performance index test, fixed-formula
  limits); a provisional value for a work package without milestone
  data. Link reverse charge and held invoices (F4).

## A16: film-editor (S35000+)

- Broadcast loudness supplements and the EBU technical documents:
  dialogue loudness for multichannel, the radio supplement's range,
  room matching, show monitoring, dialnorm defaults, the lower peak
  ceiling for re-broadcast. Short-form short-term tolerance.
- Immersive audio: IAMF profiles and fields; BW64 and ADM (chunk IDs,
  renderer URI, which positions take the surround weight).
- Sync: per-segment and per-stage limits in a broadcast chain; a file
  inside the end-to-end limit needs no correction.

## A17: social-media-manager (S35200+)

- Reword the pack's poll lines so they cannot be read as "no polls";
  link Instagram add-ons, Shorts rules and delivery GOP (F1) and
  FFmpeg edit lists and loudnorm (F3) from the playbooks.

## A18: marketing-strategist, managing-director, copywriter,
## film-editor (S35400+)

- marketing-strategist: link lift study and reach metrics (F8) from
  the tools file; brand versus activation flex; questionnaire
  release rules for Arabic; time granularity for short-window media
  mix models. Link launch law (F5).
- managing-director: a proposal pre-release check (kind, count and
  length per line; hold a quote without a dated source; sanity
  figure for a shoot; offer a dropped element as a choice). Leave
  `library/g12/**` and `uae.md` to F4.
- copywriter: checklists for NFC normalisation and zero-hit Arabic
  cleaning; test handset and STOP reply test; store listings are
  submitted by the client's authorised user. Leave pinning to F2.
- film-editor: subtitle timing rules (out-time extension, chaining,
  shot changes) with a worked example; Cycles sample-subset merge
  and motion blur failure cases; link loudness (A16) and true-peak
  before encode.

## A19: film-editor (S35600+)

- OpenEXR as now released: every compression option with its levels
  and ranges (including the newer lossless and proxy codecs), the
  B44 condition, file size ranges; colour-interop header attributes
  and when chromaticities and the container flag are written.
- Nuke Write node: what the ACES-compliant mode forces (bit depth,
  compression, layers). ACES reference gamut compression: where it
  is applied, what is not baked or inverted. Merge operations and
  filter tables; node limits in Mocha, After Effects, Photoshop and
  Blender compositing. Link ProRes rates (F3) and C2PA (F5).

## A20: film-editor (S35800+)

- ITU HDR reference levels: skin by skin type in HLG and PQ, grass,
  graphics white in display light, HLG system gamma including the
  formula outside its nominal range, 203 to 100 cd/m2 conversion,
  current edition numbers. MaxFALL over the active image.
- Photosensitivity: flash tests, spacing by frame rate, the HDR
  relative-contrast test, measurement peaks, duration warnings.
- ACES 2.0 output transforms and their IDs; gamut compression for
  VFX pulls and returns; replacing legacy LMTs. H.265 and H.274
  metadata messages (AI usage, signing). Link OpenEXR (A19).

## A21: quality-reviewer (S36000+)

- Attribute sampling: switching rules between normal, tightened and
  reduced inspection, the reduced-inspection limit table, per-class
  switching clauses, with a worked lot decision.
- Link C2PA and IPTC (F5), photosensitivity (A20) and per-stage
  sound-to-picture limits (A16) from the review checklists; the
  smooth-motion pattern exemption in flash guidelines.

## A22: client-onboarding (S36200+)

- Platform access rules: Google Ads manager account limits and
  administrative ownership; Tag Manager and Search Console owner and
  admin limits; Shopify collaborator request limits and lapse and
  decline states; Meta business login token types and all-or-nothing
  permission lists; Business Profile owners and groups.
- Intake: show the three packages with a recommendation, one plain
  line on what the client gets, a straight yes or no question, and
  "you download the zip and post it; we do not post".
- Leave the email authentication files to F7; link Search Console
  API facts (F8).

## A23: account-manager (S36400+)

- Platform API change history with dates (conversion dating, legacy
  attribution windows, asynchronous job quotas, feature enablement,
  the offline upload route and its cut-off); link F2 and F8.
- Method: test every condition at its edge; keep interim figures out
  of client wording. Link VAT invoices (F4).

Project Manager joins A18: server-tool token overhead in the token
budget; correct any "at cost" line for real-world services to the
three dated UAE sources rule; a first-pass rate below target is
raised as a readiness issue and never changes the price; a plan goes
back to its producer.
