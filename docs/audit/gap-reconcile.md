# Gap reconcile: the audit against the later ledger entries

Worker w-gap-plan. Read only apart from this file and gap-units.md. All 339 rows
of org/ledger-map/*.json were read; the 212 rule rows graded conflict, missing,
partial or text only were searched against the whole of LEDGER.md by key word.

## Method

- A later entry that replaces or narrows a rule is quoted and the row is
  regraded against it.
- Owner call means fixing the row changes what the public sees, spends money or
  contacts people, and no later entry settles it. Every other open row is a lead
  call: the code follows the ledger.
- New grades: conflict, missing, partial, text only (still open); enforced
  (regraded); superseded (a later entry removed the rule); conduct (lead or
  process rule with no code form, closed and mapped as n/a); running (given to a
  running worker).
- 4hf waits on the owner and is not planned.

## Counts

Before (212 open rule rows):
  conflict: 12
  missing: 14
  partial: 109
  text only: 77

After reconciliation:
  conflict: 12
  missing: 9
  partial: 103
  text only: 52
  enforced: 1
  superseded: 1
  conduct: 23
  running: 11

Open and planned in a unit: 175. Waiting on 4hf: 1.

## Owner calls

- 4ip and 4kw: the public name of the search line. 4ip says 'SEO and GEO'; the
  data now says five strands and 4kl keeps 'AI' off our site. Recommend: keep
  'SEO and GEO' as the line name and describe the strands beneath it in plain
  words.
- 4go, 4gn and 4l: a Zernio subscription and Meta's approval for the agency's
  own app spend money and contact a third party, and 4ic holds 'Meta set-up'.
  Does the hold cover them? Code can start on test doubles meanwhile.
- 4fj: opening the paid-generation gate is the owner's confirmation (4hc). The
  unit builds the gate closed; this is not a code contradiction.
- 4hf: owner to confirm whether it still stands (waits).

## Rows

Line 1: id, old grade > new grade, call, unit. Then the later entry and a note.

4ch | partial > partial | lead | U08
  later: 4hj, 4ho: fixed prices replace x 5 for listed items
  note: x 5 remains only for items not in the table.
4fz | partial > partial | lead | U08
  later: none found
  note: test media source field
4gr | conflict > conflict | lead | U08
  later: 4hq: 'Paid ads management is one service at AED 3,000'
  note: x 20 is replaced by a fixed price. Skill and test still pin x 20.
4hj | conflict > conflict | lead | U08
  later: 4io: 'we don't have VAT' (closes the VAT question)
  note: Prices are plain AED. Table still missing.
4hm | text only > text only | lead | U08
  later: 4hq, 4hs: lines changed
  note: Service scope list covers the merged table.
4ho | conflict > conflict | lead | U08
  later: 4hq, 4hs, 4io, 4ip: ads 3,000; hosting 500 a year; no VAT; SEO and GEO
  note: Use the merged table, not 4ho's own lines.
4hp | partial > partial | lead | U08
  later: none found
  note: Add x 1.2 to the quote path.
4hq | text only > text only | lead | U08
  later: 4hr: replies automated
  note: Same fix as 4hj.
4hs | text only > text only | lead | U08
  later: none found
  note: Same fix as 4hj.
4hz | partial > partial | lead | U08
  later: 4hy: 'no extra name is charged' (4hz is later and narrows it)
  note: Price table.
4az | conflict > conflict | lead | U05
  later: 4gj: 'asks questions with straight answers'
  note: 4gj narrows it: choices, never free text. The page still asks free text.
4bm | missing > missing | lead | U05
  later: none found
  note: No later entry. 4fq (UAE only) agrees.
4bp | missing > missing | lead | U05
  later: 4fu: 'collects all of it before it closes'
  note: Still missing: the host refusal.
4bq | missing > missing | lead | U05
  later: 4gj and 4hr: offers, WhatsApp or booking, comments and replies
  note: The five choices still do not exist as settings. Same fix, 4hr adds DMs.
4br | conflict > conflict | lead | U05
  later: 4gj: 'no open conversation ... straight answers'
  note: Narrowed to: no free-text questions, no questions document.
4h | partial > partial | lead | U05
  later: none found
  note: The pure rule is tested and stored, but no engine caller outside tests
    and no apps/web screen shows it. Render it on the set-up page and test that.
4o | partial > partial | lead | U05
  later: none found
  note: No test ties the set-up screen to the checklist lines: compare the
    screen's items with the template in a test.
4bs | partial > partial | lead | U01
  later: none found
  note: Monthly renewal reminder and the email code are tested. A mobile number
    is not collected and 'design follows MubinFlow' is text.
4fs | partial > partial | lead | U01
  later: none found
  note: see 4ft
4ft | conflict > conflict | lead | U01
  later: none found
  note: No later entry. Ledger says the sign-in must send a code.
4im | partial > partial | lead | U01
  later: none found
  note: Test that only the operator mark opens the gate
4ba | partial > partial | lead | U06
  later: none found
  note: Rival names are masked in the app and offers are checked in the
    recommendation only. Copy and calendar posts are not checked: wire EM
    preflight-offers.ts (no caller today) into artifact_submit.
4bh | partial > partial | lead | U06
  later: 4hj: fixed prices replace x 5
  note: Name check on screens remains.
4bn | partial > partial | lead | U06
  later: none found
  note: Model, provider and tool names are refused in client documents. 'How
    many agents', cost and machine time are not, and screens are unchecked. Add
    a words list and test the app screens.
4bo | conflict > conflict | lead | U06
  later: 4hj and 4hi: fixed package prices
  note: Remove the literal; totals come from org/prices.json.
4du | partial > partial | lead | U07
  later: none found
  note: test brand string
4dv | partial > partial | lead | U07
  later: none found
  note: test service approval routes
4dz | conflict > conflict | lead | U07
  later: 4gk: service list agreed; 4ip: search line named
  note: Names in 4dz stand for three services. Align code.
4gj | partial > partial | lead | U07
  later: 4hr: replaces 'never answers those conversations' for DMs
  note: UGC service still absent from org/services.json.
4gk | partial > partial | lead | U07
  later: 4hb: 'replaces the "property is not served" part of 4gk'
  note: Property refusal is gone. Service list remains.
4ip | partial > partial | owner | U07
  later: 4kw: five strands; 4kl: 'try to avoid AI and mention smart'
  note: Rename is an owner call (public sees it). Recommend keep 'SEO and GEO'.
4kw | partial > partial | owner | U07
  later: 4ip: 'named "SEO and GEO" on every page'; 4kl: avoid "AI"
  note: Strands merged. Open: the public name of the line. Owner call.
4jw | conflict > conflict | lead | U04
  later: 4jx, 4kn, 4kp: picture model renders; Blender only for exact shape
  note: Row names GPT Image 2.6; change to Nano Banana 3.
4jy | partial > partial | lead | U04
  later: none found
  note: Make the media_make route call the plan check first
4ih | partial > partial | lead | U26
  later: 4is
  note: Test follows 4is.
4ii | partial > partial | lead | U26
  later: 4io: replaces the VAT part of 4ii
  note: Footer licence test only; no VAT line.
4il | partial > partial | lead | U26
  later: 4is: replaces the coming-soon card links of 4il
  note: Test follows 4is.
4ir | partial > partial | lead | U26
  later: 4is: coming-soon shows name and mark only
  note: Test follows 4is.
4is | partial > partial | lead | U26
  later: none found
  note: Replaces 4il links and 4ij/4ir descriptions.
4kl | conflict > conflict | lead | U26
  later: 4ks: site-v3 look retired; words of 4kl kept
  note: Site-v2 still lacks pages and copy rule.
4as | partial > partial | lead | U14
  later: none found
  note: A real person generated is flagged. Known characters and studio property
    are not blocked: add a prompt guard in media-gen.
4bt | partial > partial | lead | U14
  later: none found
  note: Keys never log. 'No test spend' is text: refuse a paid job with no
    client brief id and test it.
4cj | text only > text only | lead | U14
  later: none found
  note: 'Not cleared for client work' is a rule with no gate. Add a cleared flag
    per provider and refuse client jobs without it. Higgsfield is cleared by
    4ck.
4da | partial > partial | lead | U14
  later: none found
  note: test product ref in film plan
4dl | partial > partial | lead | U14
  later: none found
  note: secret scan in checks
4fb | missing > missing | lead | U14
  later: none found
  note: No later entry.
4fj | missing > missing | lead | U14
  later: 4hc: 'one final confirmation'; 4kr, 4kt: owner-approved picture spend
    for own site
  note: Gate stays for test and client spend. Opening it is the owner's, not a
    code unit.
4he | text only > text only | lead | U02
  later: 4hf: replaces the lead's reading in 4he (fixed pipeline, time budgets)
  note: Prerequisites only, no timers; touches 4hf files.
4ib | text only > text only | lead | U02
  later: 4hc: website is the first test
  note: Launch gate.
4jq | partial > partial | lead | U02
  later: 4ky and 4ke: lifecycle for our own site
  note: Shares production.json with visual-flow.
4jr | text only > text only | lead | U02
  later: 4kp: picture prompts and edits
  note: Same fix as 4jq.
4kp | text only > text only | lead | U02
  later: 4kq amends 4kp: creative director approves
  note: Order test.
4kq | partial > partial | lead | U02
  later: none found
  note: Add website-motion artifact.
4y | conflict > conflict | lead | U02
  later: 4ft: 'silence on a preview counts as approval'
  note: Still conflicts: 4y says 'a video deliverable needs the client's
    approval every time'. The two agree (silence is the preview answer; a
    standing release is not).
4ik | text only > text only | lead | U03
  later: none found
  note: Flag an owner-choice question in a step record
4it | text only > text only | lead | U03
  later: none found
  note: Log patch rounds in the step record; flag past two
4jz | partial > partial | lead | U03
  later: none found
  note: Need a signed business-read before any production artifact
4ka | text only > text only | lead | U03
  later: 4kq: 'The creative director ... not the owner, approves'
  note: Field recommended-by.
4kc | partial > partial | lead | U03
  later: none found
  note: Step record: a judgement needs a gemini-review file
4kh | partial > partial | lead | U03
  later: none found
  note: Engine: refuse a step start with no order file version
4de | partial > partial | lead | U09
  later: none found
  note: 1/0.9 cap test.
4df | partial > partial | lead | U09
  later: none found
  note: test one generation per piece
4fu | partial > partial | lead | U09
  later: 4fx
  note: Intake completeness test.
4fx | partial > partial | lead | U09
  later: 4fx replaces the measured run of 4fu
  note: Wire spec-cost into the quote.
4gg | partial > partial | lead | U09
  later: none found
  note: test no revision line
4hi | partial > partial | lead | U09
  later: none found
  note: Replaces 4hh; org data and cost basis test.
4gh | text only > text only | lead | U11
  later: none found
  note: test no licence refusal
4gi | partial > partial | lead | U11
  later: none found
  note: stale-phrase test on skills
4gm | partial > partial | lead | U11
  later: none found
  note: Pack wording.
4ja | partial > partial | lead | U11
  later: none found
  note: build-agents test: every item id appears in the agent file
4je | partial > partial | lead | U11
  later: none found
  note: check-org: tools named in packs must exist in agent tools
4c | partial > partial | lead | U29
  later: none found
  note: Twelve kinds, ticked-and-linked and customer-content permission are
    checked. 'Shoppable needs a linked catalogue' appears nowhere in code: add
    it to EM scope.ts with a test.
4d | partial > partial | lead | U29
  later: none found
  note: Two budgets and the boosting cap are tested. 'The module never holds
    boosting money' rests on absence: add a test that the payments port refuses
    a charge for ad spend.
4i | partial > partial | lead | U29
  later: none found
  note: A job above the supplied right size is refused, but marketingRightSize
    has no caller: the agent supplies rightSize. Compute it in
    toolhost-render-ledger and test the mismatch.
4hb | partial > partial | lead | U18
  later: none found
  note: Row stands; it is the replacement for 4gk.
4hn | partial > partial | lead | U18
  later: none found
  note: Store the monthly figure at intake; refuse spend above it
4hr | partial > partial | lead | U18
  later: 4hq: replies inside the AED 3,000 service
  note: Webhook route depends on Zernio (U20).
4aw | partial > partial | lead | U22
  later: 4ic: public pages only for now
  note: Deny test.
4bc | partial > partial | lead | U22
  later: none found
  note: Five accounts per leaf are checked. 'Never a sector' is not: add a test
    that no category id is a bare sector.
4bu | partial > partial | lead | U22
  later: none found
  note: Apify is gone and ScrapeCreators is tested. Nothing blocks its return:
    add Apify to a dependency deny check.
4hl | partial > partial | lead | U22
  later: none found
  note: Build ten studies.
4q | partial > partial | lead | U22
  later: none found
  note: The document, its cadence and readers are enforced. 'Public sources
    only, contacts no one' is text: see 4aw.
4el | partial > partial | lead | U23
  later: none found
  note: site_check before release
4gv | partial > partial | lead | U23
  later: none found
  note: Add a reduced-motion/static-fallback check to site_check
4in | partial > partial | lead | U23
  later: 4kp, 4ks: picture-led design after site-v3 retired
  note: Keep: canvas and motion still required; 4kp does not withdraw 4in.
4iq | partial > partial | lead | U23
  later: none found
  note: Make the cold-review score a gate on website-build
4jg | partial > partial | lead | U23
  later: none found
  note: site_check: pure black/white, preloader and cursor checks
4n | partial > partial | lead | U19
  later: 4ic: TikTok data hold
  note: LinkedIn and Snapchat build; TikTok limit stated.
4gn | text only > text only | owner | U20
  later: 4go
  note: See 4go.
4go | missing > missing | owner | U20
  later: 4ic: 'no purchase, no account step' on Meta set-up (hold)
  note: Owner call: does the hold also cover the Meta app approval and a Zernio
    subscription (spend, contact)? Code can start on doubles.
4gq | partial > partial | lead | U20
  later: none found
  note: Posting-only scope test.
4l | partial > partial | owner | U20
  later: 4go
  note: Waits on the 4go owner call.
4ej | partial > partial | lead | U30
  later: none found
  note: test app wordmark
4gl | partial > partial | lead | U30
  later: none found
  note: Zip export build after the gate.
4v | partial > partial | lead | U30
  later: none found
  note: Retention days and kept copies are tested. The library screen by month,
    platform and kind is absent: no 'library' in apps/web/src.
4ga | missing > missing | lead | U31
  later: 4hp: 'replaces the UGC margin bands of 4ga'
  note: Margin now x 1.2. Build waits for the gate.
4gc | missing > missing | lead | U31
  later: 4hp: 'x 1.2 for every talent line'
  note: Margin now x 1.2. Build waits for the gate.
4gb | missing > missing | lead | U32
  later: none found
  note: No later entry. Build waits for the gate.
4bx | partial > partial | lead | U10
  later: none found
  note: The six packs exist and validate. Nothing ties a provider adapter to a
    pack: test that each adapter has one.
4by | partial > partial | lead | U10
  later: none found
  note: Matrix shape is tested. Whether the gaps closed is judged by hand: link
    each row to an eval.
4cc | partial > partial | lead | U10
  later: none found
  note: 28 bars for 31 agents: film-producer, logo-designer and
    business-kit-designer have none. Add a test that every org agent has
    docs/assessment/bars/<id>.md.
4e | partial > partial | lead | U10
  later: none found
  note: The pack exists and validates. Nothing fails if it is detached from the
    four named agents: assert it in org/packs.json tests.
4en | partial > partial | lead | U10
  later: none found
  note: matrix gate on service
4eo | partial > partial | lead | U10
  later: none found
  note: See 4en.
4gt | partial > partial | lead | U10
  later: none found
  note: Gate "built" rows on a dated run file in Backed by
4hg | partial > partial | lead | U10
  later: 4hh: Opus for four of 31 agents
  note: Opus set check.
4dr | partial > partial | lead | U34
  later: none found
  note: test standing rhythm
4ez | partial > partial | lead | U34
  later: none found
  note: wire chain into host
4fq | partial > partial | lead | U34
  later: none found
  note: repo-wide UAE-only check
4gd | partial > partial | lead | U34
  later: none found
  note: test approvals resolve
4ed | text only > text only | lead | U12
  later: none found
  note: check no images in library
4ee | text only > text only | lead | U12
  later: none found
  note: see 4ed
4ht | text only > text only | lead | U12
  later: none found
  note: Logo package steps as artifacts in org/ with a test
4hu | text only > text only | lead | U12
  later: none found
  note: Same fix as 4ht
4hv | text only > text only | lead | U12
  later: none found
  note: Same fix as 4ht
4hw | text only > text only | lead | U12
  later: none found
  note: validate-pack: need a client-must-give list
3f | partial > partial | lead | U13
  later: none found
  note: A missing role pack fails check-org, but a missing shared pack passes
    validate-pack --all (exit 0, ABSENT). Same fix as 3e. The count of eight is
    long out of date.
3g | partial > partial | lead | U13
  later: none found
  note: Checked: source records are complete and every [S#] resolves. Not
    checked: that a limit, price or law statement has a citation or a [judgment]
    tag. Add a lint for numbers with no tag.
3j | partial > partial | lead | U13
  later: none found
  note: Release data per agent is checked. 'Acting alone' sections sit in 61
    pack files but no check requires one: add it to tools/lib/structure.mjs.
3m | partial > partial | lead | U13
  later: none found
  note: Enforced: sign-off and review fields, major strategy, KPI tree. Text
    only: the five defined words and 'one home for each fact'. Add a words check
    for the five terms.
3n | text only > text only | lead | U13
  later: none found
  note: No test reads the fixture table. Add a test that pack examples use the
    figures in fixture-clients.md.
4gs | partial > partial | lead | U13
  later: none found
  note: check evals for practicals
4gx | partial > partial | lead | U13
  later: none found
  note: validate-pack: techniques need fits and misfit lines
4s | partial > partial | lead | U13
  later: none found
  note: Score sheet is tested; packs need 8 scenarios, not the ten worked
    decisions asked. Raise MIN_SCENARIOS or add a ten-decision check for the
    media packs.
4ae | partial > partial | lead | U15
  later: none found
  note: Components are tested one by one. Nothing fails when a finished piece
    lacks depth or motion blur: that waits for the viewer.
4ai | partial > partial | lead | U15
  later: none found
  note: A contrast floor is measured. Components still lay a plate (lowerthird
    panel, textmask plateOpacity) and nothing fails: add a catalogue test that
    bans plate props over pictures.
4ad | partial > partial | lead | U16
  later: none found
  note: Pinned installs and the studio library are tested. 'Top five of the
    field' is judged only by people: require a comparison record naming five
    references in the review decision.
4x | partial > partial | lead | U16
  later: none found
  note: Pass marks 85 and 90 and the critical failures are in the schema. The
    six practical tests are process only: record each as a dated run file and
    check it.
4ar | partial > partial | lead | U17
  later: none found
  note: Model as a setting and the call record are tested. The blind test 'on a
    schedule' has no check: record a dated test per kind.
4bv | partial > partial | lead | U17
  later: none found
  note: Engine paths are tested. 'One real test per film type, judged by the
    viewer' is not recorded: add a per-type proof file check.
4dh | partial > partial | lead | U17
  later: none found
  note: test index covers tools
4do | partial > partial | lead | U17
  later: none found
  note: drop Topaz study file
4aj | partial > partial | lead | U21
  later: none found
  note: Skills come in by data and the run is audited. 'The lead touches none of
    it' is text: stamp hand edits in the run record.
4ef-c | partial > partial | lead | U21
  later: none found
  note: host deny list test
4et | partial > partial | lead | U21
  later: none found
  note: see 4ef-c
4ev | partial > partial | lead | U21
  later: none found
  note: none
4gw | partial > partial | lead | U21
  later: none found
  note: validate-pack: fail a pack line naming a session skill
4if | text only > text only | lead | U24
  later: none found
  note: site_check: compare used colours with palette.css
4ix | partial > partial | lead | U24
  later: none found
  note: Add checks for L1-L3 grids and I-series imagery
4iy | text only > text only | lead | U24
  later: none found
  note: site_check: flag SVG-shape-only imagery
4jb | text only > text only | lead | U24
  later: 4kp: pictures are made directly, no Blender layout first
  note: Keep the never-list; 3D wording narrowed by 4kp.
4jh | partial > partial | lead | U24
  later: none found
  note: copy-lint: ban "Learn more" and "Click here"
4iv | text only > text only | lead | U25
  later: none found
  note: Index lab/cap-* with a reference-pair file; test it exists
4iw | text only > text only | lead | U25
  later: none found
  note: Covered by 4iv. Same unit.
4ji | partial > partial | lead | U25
  later: none found
  note: Add rounds and grade; refuse premium under 3
4jn | text only > text only | lead | U25
  later: none found
  note: Coverage table, rule to pack line, checked by a test
1a | text only > text only | lead | U27
  later: 4fn: 'up to 20 sub-sessions at once (replaces the 10 of 4fm)'
  note: Rule 6 has moved on. Brief check also covers the model line (4ge).
3c | text only > text only | lead | U27
  later: none found
  note: tools/check-public.mjs in check:a: scan tracked files for key patterns
    and a hashed list of client names.
4af | text only > text only | lead | U27
  later: none found
  note: Same fix as 3c: a public-safety scan in check:a.
4aq | text only > text only | lead | U27
  later: none found
  note: Nothing fails if n8n or a like tool is added: add a deny list of
    workflow tools to a package.json check.
4bb | partial > partial | lead | U27
  later: none found
  note: CI runs on every pull request. The 'no client names, figures or secrets'
    half is text only (see 3c).
4bj | text only > text only | lead | U27
  later: none found
  note: Process. The client-name half needs the scan in 3c.
4bw | text only > text only | lead | U27
  later: none found
  note: No .claude/settings.json exists. Add a PreToolUse hook that blocks lead
    edits outside LEDGER, HANDOVER and briefs.
4fn | text only > text only | lead | U27
  later: 4ge: 'Every worker is Sonnet or Haiku' (replaces the Opus writers of
    4fn)
  note: Session cap of 20 checked by the brief check.
4ge | text only > text only | lead | U27
  later: none found
  note: brief model linter
4kg | text only > text only | lead | U27
  later: none found
  note: Check: each landed-* test names a lab/ run file that exists
4cg | text only > text only | lead | U28
  later: none found
  note: Corrections can be filed, but nothing stops client work before the build
    ends. Add a run-start gate on an owner-site flag.
4cm | text only > text only | lead | U28
  later: none found
  note: lint judge rubrics
4cn | text only > text only | lead | U28
  later: none found
  note: test-client allow-list
4cp | text only > text only | lead | U28
  later: none found
  note: test taste pack is cited
4cq | text only > text only | lead | U28
  later: none found
  note: launch switch tied to routes
4cr | text only > text only | lead | U28
  later: none found
  note: check report per post
4cs | text only > text only | lead | U28
  later: none found
  note: pin line in a test
4ct | text only > text only | lead | U28
  later: none found
  note: check reports exist
4cv | text only > text only | lead | U28
  later: none found
  note: check field coverage
4cy | text only > text only | lead | U28
  later: none found
  note: proof spend ceiling
4cz | text only > text only | lead | U28
  later: none found
  note: see 4cq
4di | text only > text only | lead | U28
  later: none found
  note: see 4cq
1b | partial > partial | lead | U33
  later: none found
  note: Roster, hand-offs and flow are checked. 'Equal to a senior expert' is
    judged only by hand-run evals: add a graded-eval floor (packages/eval-run)
    to check:all.
4bd | partial > partial | lead | U33
  later: none found
  note: Parts are built and tested. Whether each phase proof exists lives only
    in HANDOVER.md: add a phase-proof record check.
4dd | text only > text only | lead | U33
  later: none found
  note: course-material leak check
4dg | text only > text only | lead | U33
  later: none found
  note: check tool to package map
4ex | text only > text only | lead | U33
  later: none found
  note: test each agent has a paper
4fy | text only > text only | lead | U33
  later: none found
  note: recorded intake eval
4t | text only > text only | lead | U33
  later: none found
  note: No check fails if a pack was never run or graded. Add
    tools/check-assessed.mjs: a dated graded run per pack.
3k | text only > conduct | lead | -
  later: none found
  note: No code can fail. Accepted as conduct; map as n/a.
4ag | text only > conduct | lead | -
  later: none found
  note: Lead conduct. Accepted as conduct.
4ah | partial > conduct | lead | -
  later: 4bb: pull requests now used
  note: No-PR line replaced by 4bb. Studio catalogue is checked. Closed.
4bk | text only > conduct | lead | -
  later: none found
  note: Process. Accepted as conduct.
4ci | partial > superseded | lead | -
  later: 4hh: 'replaces the 9, 17 and 30 of 4ci'; 4hi: 'replaces 4hh ... 16 and
    24 pieces'
  note: Tiers of 9, 17 and 30 are gone. Open part moves to 4hi.
4co | text only > conduct | lead | -
  later: none found
  note: Lead conduct. Accepted as conduct.
4dm | text only > conduct | lead | -
  later: none found
  note: Mastery claim; no code form. Accepted.
4dp | text only > conduct | lead | -
  later: none found
  note: One-off study brief. Closed.
4dq | text only > conduct | lead | -
  later: none found
  note: Judged by the creative director; landed tests exist. Closed.
4eg | text only > conduct | lead | -
  later: none found
  note: Process while the build ran. Closed.
4eh | text only > conduct | lead | -
  later: none found
  note: Covered by 4dg check in the evidence unit.
4ei | text only > running | lead | -
  later: 4ky: 'MubinFlow is opened as client zero'
  note: Given to the client-zero worker.
4ek | text only > running | lead | -
  later: 4ky
  note: Client zero. Given to the client-zero worker.
4em | text only > running | lead | -
  later: 4ky
  note: Client zero. Given to the client-zero worker.
4eu | text only > conduct | lead | -
  later: none found
  note: Tests confirm; see 4cq. Closed.
4fc | text only > conduct | lead | -
  later: 4hc: 'one final confirmation'
  note: Exam programme history. Closed.
4fd | text only > conduct | lead | -
  later: 4hc
  note: Exam programme history. Closed.
4fe | text only > conduct | lead | -
  later: none found
  note: landed-fix-0 test exists. Closed.
4fg | text only > conduct | lead | -
  later: 4hc
  note: Exam programme history. Closed.
4fh | text only > conduct | lead | -
  later: 4hc
  note: Exam programme history. Closed.
4fi | text only > conduct | lead | -
  later: 4hc
  note: Exam programme history. Closed.
4fk | text only > conduct | lead | -
  later: none found
  note: Process. Closed.
4fl | text only > conduct | lead | -
  later: none found
  note: Lead conduct. Closed.
4fo | text only > conduct | lead | -
  later: none found
  note: Lead conduct. Closed.
4fr | text only > conduct | lead | -
  later: 4ge
  note: Lead conduct. Closed.
4fv | text only > conduct | lead | -
  later: 4hc: 'No design work starts before the confirmation'
  note: Order of work. Closed.
4hf | conflict > conflict | waits 4hf | -
  later: none; owner to confirm
  note: Not planned. Units touching its subject: U01, U02, U09, U18.
4ic | text only > conduct | lead | -
  later: none found
  note: Hold; no code. Closed. Bears on 4go and 4n.
4jd | partial > enforced | lead | -
  later: none found
  note: Python tests exist and no fix was named. Regrade.
4ke | partial > running | lead | -
  later: 4ke: website path
  note: Website path given to visual-flow. Other parts are in U03.
4ku | missing > running | lead | -
  later: none found
  note: Given to visual-flow.
4kv | missing > running | lead | -
  later: none found
  note: Given to visual-flow.
4kx | missing > running | lead | -
  later: none found
  note: Given to visual-flow.
4ky | partial > running | lead | -
  later: none found
  note: Given to client-zero.
4kz | missing > running | lead | -
  later: none found
  note: Given to visual-flow.
4la | missing > running | lead | -
  later: none found
  note: Given to usage-ledger.
4lb | partial > running | lead | -
  later: none found
  note: Given to visual-flow.
