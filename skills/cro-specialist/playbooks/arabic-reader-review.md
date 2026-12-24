# Playbook: Arabic review by automated readers and the results log

Trigger: any Arabic page, flow, ad landing or test variant; or a
claim that Arabic converts better or worse. Output: a review note and
an entry in the client's Arabic results log
(fields below). Effort: 1 to 3
hours per page.

Why: published evidence on Arabic web conversion is thin, so
[the evidence file](../frameworks/arabic-rtl-evidence.md) grades most
claims C. The way to learn what works for this client's Arabic readers
is an attested-usage review plus the client's own results, kept in one log.

## What a senior does and refuses

- Treats the Arabic page as its own page: own wireframe, own copy,
  own test, own review.
- Never calls Arabic copy "reviewed" until the Arabic gate, with its
  Opus second check, has passed.
- Never quotes a figure for what Arabic does to conversion; quotes
  the client's own log with its limits.
- Refuses to ship Arabic that has not passed the gulf-reader's
  attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).

## Review route, in order

1. Defects first, no opinion needed: reversed phone number or price,
   currency on the wrong side, broken wrapping, untranslated
   button, Latin-only validation, mirrored icons that should not
   mirror, a form that rejects Arabic names
   ([UAE specifics](../uae.md)).
2. The arabic-editor reviews the language: spelling, agreement,
   address (feminine or masculine, singular or plural), register,
   numerals, religious phrases and punctuation. Send the text with
   the page's job, the audience and the client's Arabic sheet. The
   editor's severity ranking sets what blocks release.
3. The copywriter checks voice and transcreation when the text was
   written, not translated.
4. The gulf-reader's attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`) runs on the live
   page text: two blind reads, a back-translation to English, the reader panel,
   and
   two dated public sources for every dialect word, idiom and call to
   action. If the client puts the page before its own audience, log
   that as research; it does not replace the checks.
5. Check that the page speaks of cost, trust and tone in the words of
   the client's own call notes and chats; note dialect cues in them
   without ranking dialects. No one is asked.
6. Record: each finding with severity, owner, fix and status. Send
   defects to the web-developer, language to the arabic-editor.
7. After the fix, run the attested-usage check again on the changed
   lines only.

No native reader or person is used: the Arabic gate with its Opus
second check reads every page; the reader panel is an extra read and
passes nothing alone (`docs/standards/automated-review.md`).
Say "checked by automated readers". A phrase found in no dated UAE source is
replaced; where the two reads differ and attestation does not settle
it, the plainer Modern Standard line wins. If the check has not run,
write "attested-usage check not done" in the audit; do not infer it
from the editor's pass.

## The client's Arabic results log

One log per client, kept in the agency's records, no personal data.
Each entry: date, page, what changed, language segment, source mix,
device mix, sessions, conversions, rate, decision, limit, who
reviewed. Rules:

- Compare Arabic with Arabic: same device, same source, same period;
  Arabic against English differs in segment before it differs in page
  ([analytics](../frameworks/analytics-for-cro.md)).
- Record the grade of each claim: observed in the client's data (A),
  one test (B), practice only (C).
- A single-period gap is a lead. Two matched periods or one valid
  test is evidence for this client only; never carry it to another
  client as a rule.
- Log what did not work and what was inconclusive.
- Review the log each quarter with the performance-lead and use it in
  [the roll-out record](rollout-and-learning.md).

## Log entry fields

One entry per change or read; no names of visitors. Grades: A client
data matched, B one test, C practice or lead.

Client: ____   Language set: ____   Owner: ____   Opened: ____

For each entry:

- Date and period:
- Page or flow:
- What changed (or what was read):
- Segment: Arabic-browser visitors, device mix, source mix:
- Sessions, conversions, rate (Arabic):
- Same-period English rate, if compared, and why it differs:
- Attested-usage sheet: date, links, severity of findings:
- arabic-editor review: date, sheet version:
- Decision (ship, test, hold, revert) and who made it:
- Grade (A, B, C) and the limit in one line:
- Learning for next time:

Quarterly summary: what held across two matched periods; what did
not; what to test next; what no longer needs testing. Never copy a
finding to another client as a rule.

## Testing Arabic variants

Randomise by visitor inside the Arabic-browser segment, not by site
language. Test one Arabic element at a time (headline, button,
digits, form order). At small traffic use the
[low-traffic](low-traffic-pages.md) method, with the check on each variant.

## Failure modes

- A machine translation passed as final. Catch: ask who read it and
  when.
- "Arabic converts worse" because the Arabic segment is 85 per cent
  mobile Instagram. Catch: compare same source and device.
- Findings from one reader treated as the rule. Catch: count readers.
- Review of the staging page, not the live page. Catch: read live on
  a phone.
- The log kept in a chat. Catch: it is a file with dates.

## Worked example (fictional)

Daleel Home Care asks for an Arabic quote page. Defects: price shown
"AED 290" with the currency on the wrong side, form rejects Arabic
names. The arabic-editor changes the address from masculine to a form
that suits both and fixes two agreement errors. The reader panel
reads it; two readers find the button "Send request" formal and
prefer a plainer verb: a lead, so the editor adjusts it and a test is
planned only if traffic allows. The log notes: Arabic 3.1 per cent
against English 4.4, Arabic 80 per cent mobile Instagram, grade C;
no figure quoted.
