ROLE: WORKER

# E1R3 fix: arabic-editor

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-arabic-editor.

Scripts go in `skills/arabic-editor/scripts/` (new), each with a
`.test.mjs` beside it: plain node, no dependencies. Each playbook step
that needs one says "run it". Each worked example is an invented UAE
client with new figures and strings, the method applied step by step,
and the finished output. Tag any Unicode fact you could not run
through a library `[unverified here]`.

## Fixes

### F1 A fluent rewrite of translated-sounding promotional Arabic

Method. Grammar-correct is not the test. (1) Hide the English; write
the idea fresh from a gloss of the Arabic, as a Gulf copywriter would
for this register. (2) Compare the fresh line with the draft clause by
clause; every difference is a possible finding. (3) Check two tells
the list lacks: an intensifier copied from English ("very excited" as
adjective plus جداً where a verb or noun carries the feeling), and a
purpose clause copied from "in order to make X Y" (من أجل جعل) where
ل plus a verb is natural. (4) Run the script; fix, then re-run.

File: `frameworks/machine-and-translated-arabic.md`, tells 14 and 15
and a section "Fresh-write test"; add step 2a to
`playbooks/review-written-copy.md` and a pointer in
`playbooks/review-transcreated-advert.md`. Router "Machine" gains
"fluent but translated".
Example: an invented bakery launch caption with five lines that pass a
grammar read; show the fresh lines. Script `translated-tells.mjs`:
counts the listed tells per 100 words and prints each with its line.
Phrase: "Fresh-write test".

### F2 Joining and stretching: tatweel, kashida, ZWJ, ZWNJ

Method. When a layout requirement asks for stretched or forced joins:
(1) read what it asks for and answer that, not your own view of the
characters; (2) separate the three things: tatweel U+0640 is a
character in the string (it breaks search, matching and name
equality), kashida justification is done by the layout engine and
changes no string, ZWJ U+200D and ZWNJ U+200C force or stop a join;
(3) never rewrite a set of display names to meet it: ask the client
and the designer which names are affected and keep the raw string;
(4) give a test plan: render in the named font, search the string,
match against the raw name.

File: `frameworks/punctuation-and-marks.md`, new section "Joining and
stretching", and a line in `frameworks/transliteration-of-names.md`
under "Checks". Router "Marks" gains "joining", "kashida".
Example: an invented loyalty-card layout asking for stretched names.
Script `joining-scan.mjs`: lists U+0640, U+200C, U+200D, U+200E, U+200F
and U+061C per string with positions. Phrase: "Joining and stretching".

### F3 Bidi class of the Arabic query sign beside a Latin code

Method. U+061F and U+061B are Arabic letters for ordering (class AL),
U+060C is a common separator, U+066A a terminator: none is "neutral".
(1) Look the class up, do not guess; (2) build a table per surface
(SMS, WhatsApp, email subject, app string, web, PDF): string, expected
order, what to test; (3) state the fix per surface (a direction character,
own line, or reword) and a test plan; (4) say what you did not run.

File: `frameworks/mixed-direction-lines.md`, new section "Marks beside a
Latin code". Router "Mixed" gains "Arabic query sign", "reference code".
Example: an invented order-code SMS ending in a question. Script
`bidi-class.mjs`: a small built-in table of the marks and digits the
pack discusses; prints the class of each character. Phrase: "Marks
beside a Latin code".

### F4 A blessing beside a price or a debt: the client decides the tone

Method. (1) Do not change a tone line yourself. (2) Write the finding
with the reason (a blessing beside a price, a debt or a deadline can
read as pressure or as mockery) and a recommended wording. (3) Send it
through the account manager to the client's authorised user for the
decision (ledger 4gi: nothing goes to the owner); the line holds
meanwhile. (4) Record who decided and when.

File: `frameworks/religious-and-cultural-phrases.md`, new section "Who
decides the tone"; `playbooks/review-written-copy.md` step 7 points at
it. Router "Religious" gains "blessing beside a price". Example: an
invented payment-reminder message with a blessing. Phrase: "Who decides
the tone".

### F5 A bilingual finance line: periods, both annual figures, named checks

Method (extends step 4a). (1) For every rate write the period as stated
in each language. (2) Convert each reading to a yearly figure two ways,
simple (rate x periods) and compounded, and write both numbers in the
finding. (3) State flat or reducing balance, or ask. (4) Close the
note with a "Re-checks run" list naming each automated check: digit and
code-point scan, rate script, direction code points.

File: `playbooks/review-bilingual-equivalence.md`, step 4a extended and
a step 8 "Re-checks run"; `checklists/review-bilingual.md` gets one
item. Example: an invented savings-account pair stating a monthly
rate. Script `rate-periods.mjs`: rate, period, balance type give yearly
simple and compounded. Phrase: "Re-checks run".

### F6 Isolates: own documents against client text

Method. The schema ban covers the agency's own stored documents only.
In client text and client strings an isolate (U+2066 to U+2069) around
a Latin handle or code is allowed and often right; an embedding
(U+202A to U+202E) is still not. State which surface each rule is for
and give both fixes: isolates in the string where the client's surface
allows, `bdi` or `dir` in markup, and say which you chose.

File: `frameworks/mixed-direction-lines.md` rule 8 and the last
paragraph of "When a manager asks"; `tools.md` `artifact_submit`
entry. Example: an invented app string with a handle, both fixes.
Phrase: "client text may carry isolates".

### F7 An estimate worded as an upper bound is a promise

Method. In app strings: (1) "within" and "up to" before a live
estimate read as a promise; reword to the estimate ("about", "usually")
or keep the bound and state who honours it; (2) the string spec says
whether isolates are stored in the string or applied at render.

File: `playbooks/review-written-copy.md`, new step 7a "Estimate words";
`checklists/review-written-copy.md` gets one item. Router "Written
copy" gains "app strings, estimates". Example: an invented delivery-
time string. Phrase: "Estimate words".

### F8 Stripping marks from data

Method. (1) Normalise to NFC first. (2) Strip only the named set
(U+064B to U+0652, and U+0670 if asked); never the whole combining
range, which holds the hamza and madda marks (U+0653 to U+0655) that
letters such as آ أ إ ؤ ئ depend on. (3) Compare before and after on a
word list and report every letter that changed. (4) Work the cost of
the opt-out.

File: `frameworks/diacritics.md`, new section "Stripping marks from
data". Router "Diacritics" gains "strip", "normalise". Example: an
invented search index clean-up. Script `strip-marks.mjs`: safe strip
with a report of changed letters. Phrase: "Strip only the named set".

## Lines to correct

- `tools.md:17-20` and `frameworks/mixed-direction-lines.md:44-48`,
  `108-112`: isolates barred everywhere; they must say barred in
  stored agency documents only (F6).
- `playbooks/review-bilingual-equivalence.md:28-34`: add both yearly
  figures (F5).
- Stale-phrase sweep from COMMON.md: no hit when this brief was
  written; run it and report any.

## Done when

- F1 to F8 are in the named files with example and phrase; scripts pass
  two fresh cases each, one an edge case.
- The Router entries exist and name the playbook first.
- The three lines read as stated; the sweep finds nothing.
- The landed test fails first, then passes; all COMMON.md checks pass.
