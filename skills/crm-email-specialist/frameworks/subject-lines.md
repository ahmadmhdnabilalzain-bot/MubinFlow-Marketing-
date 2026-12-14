# Framework: subject lines and preview text

Use for any send. Evidence for an optimal length is weak: vendors give
different numbers, with little data behind them [S58]. Treat length as a
test variable, not a rule.

## What vendors say

- Mailchimp advises no more than 9 words and 60 characters, shorter for
  mobile [S58].
- Litmus suggests preview text under about 90 characters and key words
  first, and warns that AI summaries may replace it [S59].

## Rules a senior applies

1. Say what the email contains in the first 30 characters; phones cut
   the rest. [judgment]
2. Match the promise to the content; misleading subjects raise
   complaints, which cost reputation more than a click gains.
3. Preview text extends the subject; never repeat it, never leave the
   default "View in browser".
4. One idea, specific numbers (AED 15 off, 3 days left), a real deadline.
5. Arabic subjects: write natively, not translated; keep the key noun
   first on the right; avoid mixing Latin brand names mid-sentence
   without testing the order.
6. Emoji: at most one, tested per audience; avoid in sector-sensitive
   sends (clinic, tax).
7. Avoid spam-trigger habits: all capitals, repeated punctuation. The
   effect is small now, but they annoy readers. [judgment]
8. Personalise with a first name only when the field is clean.

## Arabic subjects and replies: a quality guide

Arabic copy is a separate build, requested from `copy-deliverable`;
the agent never ships raw machine translation, and checks any Arabic
it drafts by the automated route in
[email design](email-design.md). A reply to a client in Arabic is held to
the same bar.

The rule when a task asks for Arabic anyway (subject lines, a reply,
a message): the agent may write a draft in natural Arabic and runs
the automated checks (render test, OCR round trip, model reader
panel, back-translation, script checks). The draft is never sent or
scheduled until those checks pass and are logged, and the client's
authorised user releases. No line says the Arabic is checked until
the dated check log exists. The residual risk, that a model reader
can miss dialect nuance, goes in the hand-off note. The samples
below are drafts of this kind.
- Write to be read: a natural sentence in clear standard Arabic
  with Gulf courtesy, not an English sentence in Arabic words.
- Key noun and date first; the deadline in the first words.
- One numeral system through the message; choose the form by
  [digits and bidi](../../uae-market/digits-and-bidi.md) and the client style.
- Arabic punctuation (، ؟ ؛); a Latin brand name or code goes at the
  end or in its own left-to-right span.
- Gender-neutral plural address ("اطلبوا") unless gender is stored.
- No false countdown: the date is a real date; "last chance" appears
  once, on the real last day.
- Preheader adds one fact and is not the subject again.

Cut-off email, Sadaf Oud (fictional), for the UAE deadline Wednesday
3 March. Arabic lines are drafts, held until the automated checks pass:
- AR 1: "اطلبوا قبل الأربعاء 3 مارس لتصلكم عطوركم قبل العيد" /
  "مجموعة عطور العيد جاهزة للطلب"
- AR 2: "آخر موعد لطلبات الإمارات: الأربعاء 3 مارس" /
  "اطلبوا الآن ليصلكم عطركم في الوقت"
- AR 3: "هل عطركم جاهز؟ الطلبات تغلق الأربعاء" /
  "بعد هذا التاريخ قد لا تصل قبل العيد"
- EN 1: "Order by Wednesday 3 March for delivery before Eid" /
  "The Eid collection is ready to order"
- EN 2: "Eid oud: the UAE cut-off is this Wednesday" /
  "Order now so it arrives in time"
- EN 3: "Is your Eid oud sorted? Orders close Wednesday" /
  "After that, delivery may miss Eid; dates are an estimate"

## Testing

Test subjects on clicks, not opens (see
[metrics](metrics-after-mpp.md)); test big differences (benefit versus
curiosity), not synonyms; see [testing](testing-small-lists.md).

## Worked example

Sahaab Skin Clinic, Eid laser offer, English: "Laser packages for Eid,
booking closes Friday" (preview: "Dr Reem's team has 12 slots left").
Arabic: "باقات الليزر لعيد الفطر، الحجز يغلق الجمعة" (Laser packages for
Eid al-Fitr, booking closes Friday). Claims and offers need the medical
director's approval first.

## Failure modes

- Clever subject, vague body.
- Urgency every send: readers stop believing it.

## Choosing

- Promotional send, English list: test benefit versus curiosity on
  clicks, 2 variants, on a list of at least a few thousand. Not
  synonyms.
- List under 2,000: do not test; pick the clearer subject and review
  across several sends [judgment].
- Arabic or bilingual list: a native-written Arabic subject for the
  Arabic segment, English for the rest. Not one bilingual subject:
  mixed direction reads badly on a phone.
- Regulated sector (clinic, finance): plain, no urgency tricks, claims
  approved first.
- Transactional: state the fact and the order or booking reference.
- Customer service tone, high-trust relationship: lower-case and
  personal is fine; a discount blast is not.

## Traps

- Reading opens after Apple Mail Privacy Protection; test on clicks.
- Copying the length rule from a vendor blog [S58]; vendors disagree.
- Emoji in clinic or tax mail.
- A subject that promises a discount the email does not contain.
- A preheader that falls back to the first line of header text
  ("View in browser").
