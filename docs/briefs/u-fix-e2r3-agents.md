# Fix wave 3 after exam 2: agent packs

ROLE: WORKER briefs. Read "Why this wave is different" and the
"Rules for every unit" in `docs/briefs/u-fix-e2r3.md` first: they
bind these units. Each unit owns `skills/<agent>/**` and
`evals/<agent>/**` for the agents it names, and nothing else. Where a
topic belongs to G1 to G3, link from the right playbook step in your
pack to the shared pack's file, name the topic, and do not copy the
fact. Every topic must be reachable from the agent's `SKILL.md`
router in one step, and from the playbook step that needs it.

## B1: quality-reviewer (S39500+)

- C2PA, current specification: the run-time fields and status codes
  a validator reports for a manifest (as spelled, including the
  malformed-metadata and process-start cases); the clause that
  requires every action to be listed; which credential-revocation
  clause holds the rule for an unknown online status, and which
  holds the stapled case. Give both the current and the previous
  numbering where sections moved. Correct the pack where a clause
  number is wrong.
- Router: a provenance or content-credential check must open the
  file that holds these, with a numbered check list.

## B2: social-media-manager (S39600+)

- Story captions through the API: link G3; correct the pack's line
  after G3's finding (state what the reference says, with date).
- Shot plan for a vertical cut: the plan must state the cut-down
  lengths and the safe area for each placement; add as numbered
  checks with a worked case.
- Reels conform: link G3 on frame rate; the playbook step says when
  to re-mux and when to repeat frames.
- Scripts: a toggle or setting named in a script is written exactly
  as the platform labels it today.

## B3: marketing-analyst (S39700+)

- A report check: mixed-case campaign values split rows; the check
  is a finding in its own right, with a worked case. Make the report
  playbook run it every time.
- Link G1 for imported-event validation, the unattributed imported
  value and dashboard card limits; link G1 for the AI-report dates.
- Summed users across rows or days is not a user count: a numbered
  check with a worked case.

## B4: arabic-editor (S39800+)

- The timed-text playbook must point to the punctuation rule for
  the definite article before quoted words (it exists in the
  punctuation framework but no playbook step names it).
- The web pre-handoff step: once direction is set in markup, remove
  the CSS direction property that duplicated it; cite the W3C
  internationalisation guidance with a verbatim excerpt.

## B5: cro-specialist (S39900+)

- Routing: a readout or form review opens the design-system and
  forms files; the experiment playbook names them at the step that
  needs them.
- Decision field: the write-up states the decision using the
  schema's exact value, never a paraphrase; a numbered check.
- The experiment tool's default threshold for the sample-ratio
  imbalance check, from its documentation, verbatim.

## B6: logo-designer (S40000+)

- Email-client support: rebuild the table from caniemail's current
  data for every feature an email signature or template uses, for
  every client column caniemail lists, with its test date. Put it
  in one reference file the signature playbook opens.
- vCard 4.0 bilingual names: when ALTID and LANGUAGE go on each
  name line (RFC 6350, verbatim), with a worked case.
- Print: the ECI or ISO data set for laminated stock, separate from
  the base set; the exact part content-type for macro-enabled Office
  templates (ECMA-376 or the Office open XML reference, verbatim).

## B7: performance-lead (S40100+)

- Conversion adjustments file: a line says an import retraction has
  no undo; check it against Google's documentation and correct it
  (link G1 for upload rules and errors).
- Spend: link G3 for the account spending limit; the build review
  checklist says which lines block launch and which are advice.
- Link G3 for LinkedIn and TikTok forms and audiences, and for the
  Graph and Marketing API version tables.
- Teach-method: the causes that send a campaign back into learning;
  single-source de-duplication across channels; the billed-cost
  report; the agency price rule for campaign work (the multiplier in
  `LEDGER.md` 4gr) stated in the pricing step.

## B8: minor fixes for passing agents, part 1 (S40200+)

- generation-specialist: provenance for text added in post (the
  action and digital source type C2PA uses; correct the file that
  says otherwise); the per-image rate of the video tool the pack
  names, from its pricing page.
- film-editor (sound-design): loudness QC tolerance, measurement channel
  settings, the current ITU-R loudness meter revision, and the
  spatial audio coordinate field, each verbatim.
- project-manager: the estimate-at-completion file gives two
  different sets of level-of-effort and cost thresholds; state both
  sources and which governs; worked case.
- social-media-manager (trends): the listening playbook step that builds a query
  links G3's repost rule and replays a draft query as it stands;
  the minimum-volume wording.

## B9: minor fixes for passing agents, part 2 (S40300+)

- cro-specialist (crm-email): Content-ID syntax for inline images (an
  addr-spec with "@", RFC 2392 and RFC 5322, verbatim) with the
  matching `cid:` reference, as a numbered check.
- client-onboarding: SPF belongs to the Return-Path domain: which
  senders go in the root record (envelope domain test) with a
  worked case; DMARC external report authorisation records and how
  an override address is used; link G3 for LinkedIn role names.
- account-manager: the reporting calendar's arithmetic for the end
  of an attribution-adjustment window after month end, with a worked
  case; the preview clock's rule for a client point that arrives
  after its window closed (LEDGER 4ea, 4fs, 4ft, 4gc), as a numbered
  check.
- operations-manager: link G2 from the playbook steps that need the
  Central Bank facts.
