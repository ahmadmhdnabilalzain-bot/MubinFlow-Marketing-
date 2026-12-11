# Audit 49: the words group

Round 49, 2026-12-11. Group `words`: copywriter, Arabic editor, Gulf
reader, community manager, social media manager. The brief is
`docs/briefs/round-49.md`; the matrices are
`docs/standards/skill-matrix-<agent>.md`.

Rules kept: no live model call, no key, no live account. `built` means
the proof ran today with the named tool and its pass line was read from
the output; it does not mean the owner has seen it work (4en), and it
claims no compliance and no mastery the proof does not show. Nothing
here says a person checked anything: readers are "automated readers"
(4er).

## Counts, before and after

Built / partly built / not built / rows.

- Copywriter: before 2 / 9 / 1 / 12; after 3 / 13 / 3 / 19.
- Arabic editor: before 5 / 5 / 0 / 10; after 8 / 6 / 1 / 15.
- Gulf reader: before 1 / 8 / 0 / 9; after 1 / 10 / 2 / 13.
- Community manager: before 2 / 8 / 1 / 11; after 2 / 13 / 1 / 16.
- Social media manager: before 3 / 8 / 1 / 12; after 3 / 13 / 1 / 17.
- **Group: before 13 / 38 / 3 / 54; after 17 / 55 / 8 / 80.**

What moved:

- One existing row went down: SM07 (the pre-publish gate), built to
  partly built. Its proof names five planted faults; the gate runs
  four other rules (AI label, alt text, plan days and slot count, the
  30-minute mark), and does not call the caption, claim or file checks.
- No existing row went up. The new code (arabic-check, reader-panel)
  is real and passes its tests, but the rows it serves also need a
  blind reader on a live key, so they stay `partly built`.
- 26 rows were added: 7 copywriter, 5 Arabic editor, 4 Gulf reader, 5
  community manager, 5 social media manager. Five are `built`: C15 (the
  platform field limits), AE11 (render and read-back), AE13 (risky
  wording refused), AE14 (the Arabic page) and SM13 (files to a
  platform profile). Built went from 13 to 17: five added, SM07 lost.
- Old matrix text that named a person (a native reader, senior judges,
  a stranger) was rewritten to automated readers, as 4er requires.
  CM11 and SM12 now use blind model judges and published exemplars.

## Checks run (2026-12-11, no key, no account)

- `pnpm install --frozen-lockfile --ignore-scripts`: done.
- engine: preflight, regulated, arabic, lexicon, gulf-calendar, taste,
  community, spike, schedule: 27 files, 605 tests pass.
- engine admath-test: 19 pass.
- packages/marketing (prepublish, social-report, creator, sync): 146
  files, 1760 tests pass.
- packages/reader-panel: 15 pass, on recorded answers.
- packages/arabic-check, after fetching its OCR data into the
  git-ignored cache: 48 pass; 4 placeholder tests skip.
- arabic-check CLI on a line with mixed digits and a Latin comma:
  failed with 3 findings, as planted.
- connect-whatsapp 24, connect-gbp 74, connect-meta 197 pass.
- connect-tiktok 102, -linkedin 67, -x 37, -youtube 74 pass.
- connect-threads 21, -pinterest 48, -snapchat 42, connect-crm 23 pass.
- listening 18 and delivery-profiles 125 pass.
- Live tests in the connectors skip without credentials.
- Every path in every "Backed by" field exists.
- `node tools/check-lines.mjs` passes.

Not run: any live model call (the reader panel and every blind judge),
any live platform account, any live CRM. Those rows say so.

## The ten gaps that most stop a real client

Ranked by how far each stops a paying client. Size: S is under a day,
M a few days, L a week or more.

1. **The new checks are not on the release path (M).**
   `packages/arabic-check` and `packages/reader-panel` are imported by
   no other package. The Arabic gate (`arabic-ready.ts`, services
   `arabic*.ts`) does not call them, so a real client's Arabic leaves
   on the older checks. Rows: AE10, GR09, C05, CM02, SM06.
2. **No live reader run (S once the key exists, connection).** The
   panel, the model judges (CM11, SM12) and the eval runs need the key
   (4eg). Every pass line that says "the panel agrees" is out of reach
   until then. Rows: many in all five agents.
3. **The pre-publish gate runs four rules, not eight (S to M).**
   `prepublish.ts` skips caption length (`delivery-profiles/copy-check`),
   banned claims (`engine/preflight-claims`), file profile
   (`delivery-profiles/check`) and a credit check. Row: SM07.
4. **No live account has been read or written (M, connection).** Ten
   connectors publish on fakes; live tests skip without client
   credentials. No post, comment, review, figure or lead has been read
   back from a real account. Rows: SM09, SM14, CM12, CM16, CM08.
5. **The Gulf word base cannot attest anything (M to L).** Every lexicon
   entry is reference only; no job collects dated posts by owner and
   country (`lexicon-attest.ts`, `packages/listening`). The Gulf reader
   can mark only "unsure". Rows: GR01, GR13, GR10.
6. **No inbox triage and no Latin-letter Arabic detector (M).**
   Nothing sorts messages into classes or order of work; the detector
   sees Arabic script only. No labelled set exists. Rows: CM04, CM13.
7. **No comment reading for four platforms (M).** TikTok, Threads,
   Pinterest and Snapchat have no comment module
   (`connect-tiktok`, `-threads`, `-pinterest`, `-snapchat`). Row: CM12.
8. **English has no reader panel (M).** The panel reads Arabic only, so
   the copywriter's English voice, headlines and articles have only
   lint and the claims gate. Rows: C01, C02, C07, CM01.
9. **Regulated and sector work is thin (M).** `regulated.ts` sorts a
   licence into a sector but reads no advert; nothing checks that a
   licence line is present; five sector frameworks against more
   sectors in `skills/industry-playbooks`. Rows: C04, C19.
10. **Nothing times or hears a script (M).** No read-time tool, no
    transcript of a generated take, no check of spoken Gulf. Rows: C08,
    AE09, GR11.

Below the ten: naming (C14) and press (C16) are not built (M each); a
trend stop is cleared by "a named person" in `trend-screen.ts`, which
4er does not allow (SM15, S); 11 of 12 AI-label rules are marked
"confirm" (SM17, S); no task-visitor for interface copy (C10, M).

## Copywriter

**Can do today, end to end.** Hold a draft's claims, offers, sensitive
and endorsement words against evidence (preflight, 605 tests in the
group pass); lint English and Arabic for stock phrasing; check Arabic
digits, direction, punctuation and terms; place dated copy in Ramadan,
Eid and national-day phases (C12); count every paid and organic field
to its platform's limit with an Arabic margin (C15, new code found in
`delivery-profiles`); check email size, width and alt text; plan a
copy test and read its verdict (`admath-test`). It writes from a pack
of 65 files with worked examples.

**Missing, ranked.**

1. Arabic quality has no live reader run; the copy path does not call
   arabic-check or the panel (C05, C06; M, wiring).
2. No English reader panel (C01, C02, C07; M).
3. Regulated wording: a licence classifier, no advert check, no
   licence-line check (C04, `regulated.ts`; M).
4. No read-time or caption tie to scripts (C08,
   `delivery-profiles/captions-check`; M).
5. Sector depth: five frameworks of many sectors (C19; S per sector).
6. Naming and taglines have no playbook or register search (C14; M).
7. Press and announcements are not built (C16; M).
8. Interface copy has no tool and no task run (C10; M).
9. Message sheet and copy deck are knowledge only (C13, C17; S).
10. Template approval for WhatsApp is not checked (C09; S).

## Arabic editor

**Can do today, end to end.** Check digits per surface, direction and
hidden marks, punctuation and brand terms with the place of each fault
(AE02, AE03, AE07); compare script and transcript or Arabic and English
with protected terms exact (AE08); render the text in its real font and
read it back by OCR with shaping and join checks (AE11, 48 tests); read
a built page for lang, dir, loaded face and Arabic as an image (AE14);
refuse risky wording without a model call (AE13); refuse release when a
review is missing or failed (AE10). Eight of fifteen rows are `built`.

**Missing, ranked.**

1. The gate does not call arabic-check or the panel (AE10; M).
2. No planted-fault drill with an answer key for spelling, agreement,
   gender and diacritics (AE01, AE04, AE06; M, a fixture set).
3. Live editor reader on the key (AE01 to AE06; connection).
4. Speech: a transcript of a generated take (AE09; M, live tool).
5. Spelling variants for Arabic keywords and hashtags (AE12; M).
6. Gulf word base is a seed list (AE05; see gap 5 above; M to L).
7. A fault log by author (AE15; S).
8. Images in CSS backgrounds are not scanned (AE14; S).

## Gulf reader

**Can do today, end to end.** Call a word Gulf only by two owners of one
country, dated, with slang aged out and reference pages never counted
(GR01); flag a wrong-country or sensitive listed word; run a word
through the six markets (GR10); check dated items against the Ramadan
and Eid calendar (GR07); hold listed sensitive words (GR08). One row
is `built`; the rest need the panel on a key.

**Missing, ranked.**

1. Nothing is attested: the base is reference only and no collector
   exists (GR01, GR13; M to L, `packages/listening`, `lexicon-data.ts`).
2. No live Gulf reader run (GR02, GR03, GR05, GR07; connection).
3. The reader to editor to gate link is not run end to end (GR09; M).
4. Sensitive list is short and its proof set unwritten (GR04, GR08; S).
5. Tone of Ramadan and Eid copy is not checked, only dates (GR07; M).
6. Spoken Gulf cannot be heard or transcribed here (GR11; M).
7. Name checks have no sound or near-name test (GR12; S).
8. Name and honorific drills have not run (GR06; S).

## Community manager

**Can do today, end to end.** Compute response share, median and 90th
percentile from a log, and catch a written figure that differs (CM03);
send a WhatsApp template only to those with valid consent, name each
person left out, and refuse a bought list (CM08); list, reply to, hide
and delete Instagram and Facebook comments once, reply to Google
reviews once (CM12, on fakes); detect a spike (CM15); run a sentiment
test with a kappa gate (CM14); pass a lead to a CRM once (CM16).

**Missing, ranked.**

1. Live inboxes never read: fakes only (CM12, CM05, CM06; connection).
2. No triage tool and no labelled set of 100 (CM04; M).
3. No comment reading for TikTok, Threads, Pinterest, Snapchat (CM12; M).
4. No Latin-letter Arabic or dialect detection (CM13; S to M).
5. No reply-fault detector and no brand-guess trial (CM01; M).
6. No Gulf reader run on replies (CM02, CM06; connection).
7. Holding statements and hand-up notes: no field check (CM07; S).
8. No night-cover replay harness (CM10; M).
9. Reply quality against exemplars never judged (CM11; M).
10. Hide actions have no read-back shown (CM05; S).

## Social media manager

**Can do today, end to end.** Check a 30-day calendar against Gulf dates
and the plan's slots (SM02); hold an AI-made post with no label, a
picture with no alt text and an over-sized period (SM07, four rules);
build a weekly report from daily figures and catch an altered number
(SM08); refuse a file off its platform profile (SM13); score creators
and hold an undisclosed paid post (SM10); detect a spike (SM11); build
a Facebook boost under a limit (SM16); publish on ten connectors on
fakes (SM09). Three of seventeen rows are `built`.

**Missing, ranked.**

1. The pre-publish gate skips four checks that exist elsewhere (SM07;
   S to M, `prepublish.ts`).
2. No live account, so no post or figure read back (SM09, SM14;
   connection).
3. No blind taste trial against award work (SM12; connection and M).
4. Retention is not read from a connector in any proof (SM03; M).
5. Boost covers a Facebook page post only (SM16; M).
6. Trend stop needs a named person; must rewrite out (SM15; S).
7. 11 of 12 AI-label rules unconfirmed (SM17; S).
8. No safe-zone render and measure for social cuts (SM05; M).
9. No hand-back run for video briefs (SM04; M, key).
10. Real creator data and rights fields unchecked (SM10; M).

## Honest limits of this audit

- The matrix's own rule was applied. Where a proof needs a blind reader
  on a live key, a live account or a person-free equivalent that does
  not exist yet, the row is at most `partly built` and says so.
- Test names were read against each proof task; where a test did not
  cover the task as written the row went down or stayed down (SM07).
- The audit covers the group's matrices and the code they name or that
  a search of `packages/` found. A package not found by that search
  may exist.
