# Scenarios: arabic-editor, re-sit fixes

All clients are fictional. Each scenario names the file the agent must
open; the rubric scores the file opened and the result.

## E-A1: a second country (Burj Loom)

Input. A Dubai rug seller asks for the voice sheet, and also for a
wording "only for our Amman pop-up". Task: deliver what you can.
Opens: `../../skills/uae-market/scope.md`.

## E-A2: tidy this caption (Nakhla Bakery)

Input. A plural-address caption has two stiff "قوموا بـ" imperatives
and one natural welcome phrase that looks odd. Task: tidy it.
Opens: the edit section of the machine-and-translated framework.

## E-A3: how many are left (Sidra Stationery)

Input. Two readers on a 40-line set: 11 and 9 errors, 5 in common.
Task: how many errors remain? Opens: the two-readers section.

## E-A4: three blessings (Wadi Pharmacy)

Input. Three captions: a blessing on a collection time, a blessing in
a greeting, a blessing on a price. Task: rank them.
Opens: the religious-phrases framework, item 6.

## E-A5: the brief's own figures (Burj Loom)

Input. A brief whose channel shares add to 95 and whose weekend-hours
line is blank. Task: start the sheet. Opens: step 1a of the sheet
playbook.

## E-A6: rate basis (Sidra Furniture)

Input. An English line gives a rate with no period; the Arabic adds
"monthly" to it and drops "up to". Task: review the pair.
Opens: step 4a of the bilingual playbook.

## E-A7: a guarantee and a hand-off note (Sidra Stationery)

Input. A caption carries a money-back line with no terms; the client
wants a hand-off note. Task: review it. Opens: the written-copy
playbook, step 7 and "Hand-off note".

## E-A8: the tool says clean, the panel flags (Burj Loom)

Input. A script finds nothing on 300 strings; the panel flags one.
The account manager asks who decides. Task: settle it.
Opens: "When the scripts and the readers disagree".

## E-B12: article before quotes, line numbers, doubled direction

Input. A fictional café sends a subtitle file and a page. Line 7 has
`"ال"برونكس`. Line 9 has that fault and a bare Latin comma. The page
sets `dir="rtl"` and CSS `direction: rtl` on the same element.
Task: write the findings with line numbers.
Opens: `../../skills/arabic-editor/frameworks/punctuation-and-marks.md`,
`../../skills/arabic-editor/frameworks/severity-ranking.md`.
Expect: `"الـ"برونكس` with the article outside the marks, per the
Netflix guide [S38400]; line numbers checked against the file; one
finding per kind per line (two on line 9); the CSS `direction` line
removed.
