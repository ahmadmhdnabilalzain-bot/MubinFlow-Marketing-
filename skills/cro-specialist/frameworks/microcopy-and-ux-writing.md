# Microcopy and UX writing for conversion

Verified: 2026-12-10.

Use when a page, form, checkout or message flow needs its small words
set: buttons, labels, hints, errors, empty states, confirmations. The
copywriter owns writing and the voice (readability, microcopy and
headline files in that pack, named here in plain text); the arabic-
editor owns Arabic correctness; this agent owns what the words must do
on the page, the evidence for them, and the test. Words and layout are
specified together, so the copy sits in the wireframe, not after it.

## Who signs what (the one statement)

The copywriter owns the writing; the arabic-editor owns Arabic
correctness; the creative-director gives final brand sign-off on
wording, as on all copy; the reader panel checks it and the client
chooses. This agent
owns neither wording nor brand sign-off: it writes the job, the limit
and the evidence, and the page spec says who signs.

## What a senior does, in order

1. Read the page as a worried visitor on a phone: at each point ask
   "what do I fear happens next?" and write the line that answers it.
2. Write the microcopy inventory (below) before any rewrite.
3. Fix errors, labels and button text first: they cost most, and a
   defect needs no test.
4. Give the copywriter the job, the limit and the evidence; do not
   write final brand copy yourself.
5. Send Arabic lines to the arabic-editor and the attested-usage check ([Arabic
   review](../playbooks/arabic-reader-review.md)).
6. Test a wording only when traffic allows; otherwise record the
   change and read it before and after, with its limit.

## Rules, with the evidence

- Buttons say what happens next, in the visitor's words: "Book on
  WhatsApp", "See my delivery cost", not "Submit". Command labels are
  short and start with a verb [judgment]; Nielsen Norman Group's
  UX-writing guide indexes the evidence on short copy [S108]. Grade
  C for any claimed lift; a verb-led label is the default, not a
  proven winner.
  See [calls to action](calls-to-action.md).
- Labels sit outside the field and stay visible; a placeholder is an
  example, not the label [S10].
- Ask for less: the average checkout has 11.3 fields and about 8
  are enough [S106]; every field needs a reason to stay.
- Say why you ask: "Your number, so the clinic can confirm by
  WhatsApp" next to a phone field. Reasons cut the doubt at the
  point of doubt ([friction](friction-and-anxiety.md)).
- Errors do three things: say where, say what, say how to fix, in
  plain words and next to the field; never blame the person. Make
  them visible, constructive and low in effort [S100]. Validate when
  the person leaves the field, not on the first keystroke; clear the
  message as soon as the value is right [S107].
- Examples carry formats: "e.g. 050 123 4567" for a UAE mobile; allow
  +971 and spaces and fix them for the person
  ([forms](../playbooks/forms-and-lead-flows.md)).
- Cost words show cost: "AED 38 delivery, free over AED 150", total
  with VAT before payment ([UAE specifics](../uae.md)).
- Confirmation says what happens and when: "We reply on WhatsApp
  within 2 working hours (9am to 6pm)": a promise the client has
  agreed it can keep, and no more [judgment].
- Empty states and failures give a next step: a basket with no items
  links to the best-seller page; a failed payment says the card was
  not charged only if that is true.
- Reading level: short words, one idea a line; read it aloud once
  [judgment].

## Microcopy inventory (build before editing)

One row per piece of text on the money path:

| Place | Current text | Job | Problem | Proposed | Owner | Evidence |

Places: first-screen button, nav label, each form field label, hint,
placeholder, each error, consent line, progress label, basket line,
delivery line, payment button, confirmation, email subject after
action, WhatsApp pre-filled message ([S45]). Evidence is a recording
note, survey verbatim, transcript line or a source tag; blank means
a judgment.

## Voice of customer first

Pull words from reviews, chat and call notes and survey answers
([user research](../playbooks/user-research.md)); a visitor's own
phrase ("same-day", "no hidden charges") beats the company's. Quote
the source row, never a person's name.

## Arabic microcopy

- Write Arabic buttons and errors in Arabic, not translated from
  the English line; length differs, so test the button at both
  widths.
- Address: second person plural or masculine singular by default
  is a trap on a service for women; the copywriter and arabic-editor
  packs hold the rule for address by audience, so ask them, and state
  the address form in the spec.
- Khaleeji register for a casual brand, plainer standard Arabic for a
  bank, clinic or government-linked client; the arabic-editor sets it.
- Digits: follow the client's sheet; Latin digits inside prices and
  phone fields are the safe default; check with the editor.
- Placeholders and error text change direction with the field; test
  the typed Arabic name field accepts Arabic letters.

## UAE specifics

- WhatsApp is a first route: label it "WhatsApp" with its icon, state
  the reply time, pre-fill the message with the page's topic.
- Healthcare, finance and property lines need the client's signer;
  microcopy that states a price, a result or a guarantee is a claim:
  see the compliance pack's consumer protection and healthcare files
  ([compliance pack](../../compliance/SKILL.md)).
- Ramadan and Eid copy changes hours and delivery lines; update them
  with the client's real hours.

## Error messages, read 2026-12-14 [S15725]

- Show an error next to the field and in a summary at the top of the page;
  use the same words in both [S15725].
- Say what went wrong and how to fix it, in plain, positive language; skip
  "valid" and "invalid"; give no example in the message when an example is
  on screen [S15725].
- Do not clear what the person typed: keep both the passing and failing
  answers [S15725].
- Do not use an error for something the user cannot fix (not eligible, no
  capacity); send them to a page that explains and says what to do next
  [S15725].
- Mark the message in red after the label and hint, with a red border on
  the field, and add a hidden "Error:" prefix for screen readers [S15725];
  colour alone is not enough ([accessibility](accessibility-for-conversion.md)).
  In Arabic pages translate the prefix [S15725].

## Choosing

- Form with validation errors: fix messages first; a defect needs no test.
- Button and label wording: follow the action-wording model in
  [calls to action](calls-to-action.md); test only with traffic.
- Arabic page: have the arabic-editor write the error lines, not a
  translation of the English ones.
- Not-eligible or sold-out states: a plain page with the next step, not a
  red error.
- Phone field rejecting valid UAE numbers: loosen the rule (accept the
  +971 and 05 forms) before rewriting words.

## More traps

- Messages that blame ("you entered...") rather than help.
- "Please try again" with no reason.
- Resetting the form after a failed submit.

## Common failures

- "Submit" and "Click here". Catch: read every button without its
  context.
- Errors that say "invalid input". Catch: submit each field wrong.
- Reasons missing next to sensitive fields. Catch: list each field's
  reason; blank means add one.
- Promising a reply time the team cannot keep. Catch: ask the client
  to agree the time in writing.
- Arabic button truncated or in English letters. Catch: view live in
  Arabic at 360 px.

## Worked example (fictional)

Rimal Roastery's checkout: the button says "Continue", the phone error says
"Invalid", no reason beside the phone field, the delivery cost appears on the
payment step. Inventory rows give: "Continue" to "See delivery cost and pay";
phone hint "For the courier only. e.g. 050 123 4567"; error "Add 9 digits after
05, or start with +971"; delivery line "AED 18, free over AED 150" on the basket
page. All four are defect fixes shipped without a test; the Arabic versions go
to the arabic-editor and the attested-usage check before release. The wording of
the button is logged as a hypothesis for a test only if traffic allows.
