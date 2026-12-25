# Review method questions: sampling, language, claims, provenance

Technical questions with keys (4gs: no hands-on task). Core first, then
expert; the selection questions ask which route fits a brief and why not
the others (4gx). Answers come from the files named.

### RM19 (expert)
Six cards show AED 85 where the sheet says AED 58. Give a five-whys that stops
in the right place.

Expected answer: Typed from a voice note; the sheet was not in the template;
the sample price was not marked as a placeholder; the template had no
placeholder style. Cause: no placeholder convention. Stopping at "typing slip"
or at a person cures nothing.
File: `library/review-method/defect-root-cause.md`

### RM20 (expert)
Five readers all pass a line. What does that support, with what bound?

Expected answer: "No common fault found", not "fine for the market". With 5 of
5 clean, the faulty share could still be about 45 per cent at 95 per cent one-
sided confidence.
File: `library/review-method/back-translation-panel.md`

### RM21 (expert)
A word-for-word Arabic line back-translates perfectly. Why is that not a pass?

Expected answer: Back-translation tests meaning, not fluency. A literal line
returns the English it copied and can still read as a translation; the reader
panel tests fluency and tone.
File: `library/review-method/back-translation-panel.md`

### RM22 (expert)
Why does an Arabic-Indic digit and a Western digit in one line matter for
display?

Expected answer: They have different bidirectional classes (AN against EN) and
order differently inside a line; a piece uses one family throughout, as the
sheet says, and display is checked on the rendered output.
File: `library/review-method/arabic-proof-rows.md`

### RM23 (expert)
Name the four buckets of the escape question for a late critical.

Expected answer: No check existed; a check existed and was skipped; a check
existed and could not see it (wrong tool or sample); a check saw it and the
note was lost. Each has a different cure.
File: `library/review-method/defect-root-cause.md`

### RM24 (expert)
What is the difference between a well-formed, valid and trusted C2PA manifest?

Expected answer: Well-formed follows the specification; valid is well-formed,
unmodified since signing and its signature validates; trusted is valid with a
signer on an accepted trust list. Valid does not mean the claims are true.
File: `library/review-method/provenance-check.md`

### RM25 (expert)
A JPEG with a manifest is re-encoded by FFmpeg; a second copy is made with -c
copy. What does the sniff show, and what follows?

Expected answer: The re-encode loses the marks; the stream copy keeps them. So
"no manifest" is no evidence either way; never write "no AI used" from a clean
sniff.
File: `library/review-method/provenance-check.md`

### RM26 (expert)
What is the difference between a hard and a soft binding?

Expected answer: A hard binding is a cryptographic hash of the file's bytes; a
soft binding is a non-unique identifier such as a fingerprint or an invisible
watermark, which can find the manifest again after the file lost it.
File: `library/review-method/provenance-check.md`

### RM27 (expert)
What does the reviewer record when reading a TikTok or Google policy page?

Expected answer: The URL, the date read and the page's last-updated line if it
has one; the layer, area and row result; what would clear a held row. A page
not read is written "not read", never a pass.
File: `library/review-method/platform-policy-rows.md`

### RM28 (expert)
When do you rerun everything after a change, not only the touched checks?

Expected answer: When the change is global (a new template, colour profile,
encode or font), when the maker cannot say what changed, or when the last pass
was returned for a critical. Never carry a pass across a new render.
File: `library/review-method/regression-review.md`

### RM29 (expert)
Numbers 3 to 10 and 11 or more take different forms of the counted noun in
Arabic. Give a price example of each.

Expected answer: 3 to 10: the opposite gender and a plural (خمسة دراهم); 11
and above: a singular accusative (أحد عشر درهماً). Currency and number lines
are critical rows.
File: `library/review-method/arabic-proof-rows.md`

### RM30 (selection)
Brief: 25 hero stills for a clinic's launch; one critical class (a wrong phone
or price). Plan sampling, or check all?

Expected answer: Check all 25. Under about 30 items, or with an unbearable
critical class, a plan adds risk and saves little. Rejected: a plan (n, c);
even a good one leaves a hole on the critical class.
File: `library/review-method/acceptance-sampling.md`

### RM31 (selection)
Brief: 400 story cards on three templates; the first sample finds one fault.
Lot-wide plan or stratified?

Expected answer: Stratify by template (cause), sample each, then apply the
plan inside each stratum. Rejected: a lot-wide plan, because faults cluster
and the draw is not random across causes.
File: `library/review-method/acceptance-sampling.md`

### RM32 (selection)
Brief: a tagline translated into Arabic. Word-for-word back-translation, or
something else?

Expected answer: A reader panel first for tone and feel, then a back-
translation of the idea in one sentence. Rejected: word-for-word back-
translation; a slogan is a transcreation and its test is what it must do.
File: `library/review-method/back-translation-panel.md`

### RM33 (selection)
Brief: a supplier's 8 photos "shot by us", no manifest. Detector score, or
what?

Expected answer: Hash, read plain tags, sniff for marks, ask for raw files or
a shoot record for any without a camera tag. Rejected: a detector score (a
guess, not a record) and reading absence of marks as proof either way.
File: `library/review-method/provenance-check.md`

### RM34 (selection)
Brief: banner says "No. 1 specialty roaster"; evidence is the client's own
poll of 120. Run, qualify or refuse?

Expected answer: Refuse "No. 1" (E2 cannot carry a rank claim); run a
qualified line ("rated first by 120 of our customers, 2026 poll") with the
method on file, or rewrite. Rejected: accepting the own poll as E1.
File: `library/review-method/claim-substantiation.md`

### RM35 (selection)
Brief: the client changes one AED price an hour before posting. Full re-
review, diff only, or what?

Expected answer: Text diff, the impact map (every asset showing the price),
rerun of the touched checks and the critical rows. Rejected: diff only (misses
other places) and a full re-review (slow, no better).
File: `library/review-method/regression-review.md`

### RM36 (selection)
Brief: a pitch for one generated 30-second hero film, no alternatives stated,
budget allows 1.5 attempts per shot. What does the reviewer do?

Expected answer: Hold. Run the five fit questions (goal, audience, constraint,
risk, reversibility) and require two real rejected alternatives with reasons
tied to the brief. Rejected: a single "fits the brief" tick.
File: `library/review-method/approach-fit.md`

### RM37 (selection)
Brief: a legal line in English and Arabic for a clinic. Panel only, or what?

Expected answer: Independent back-translation by a second translator or
fresh-context system with every line scored, plus the reader panel. A 0 on a
price, a condition or a legal line is a critical return. Rejected: panel only,
which cannot see a dropped legal condition. File:
`library/review-method/back-translation-panel.md`
