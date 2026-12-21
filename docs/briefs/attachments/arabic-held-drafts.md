# Arabic drafts for the held lines (post-launch gate batch)

Status: drafts only. These lines stay held in English until the
weekly Arabic upgrade (LEDGER 4wa); nothing here has passed the gate
and none of it is shown to a client. Plain Modern Standard Arabic, UAE
readers, no other country's wording.

Each line below is in `org/client-arabic/held.json` (English) and in
`org/client-arabic/held-list.json` (pinned). When its Arabic passes the
gate, move it into `en.json` and `ar.json` and remove it from both
held files in the same change.

## The lines of the instant build (4xm)

### order.working-time

- English (held): We are now working on {what}. We expect it in {time}.
- Arabic draft: نعمل الآن على {what}. نتوقع تسليمه خلال {time}.

### order.needs-you-time

- English (held): Your turn: please {step}. We carry on at once when you
  reply, and expect to finish in {time}.
- Arabic draft: دورك الآن: {step}. نكمل فور ردّك، ونتوقع الانتهاء خلال
  {time}.

### delay.message-time

- English (held): There is a short delay with {what}. We are on it and
  expect to be back on track in {time}.
- Arabic draft: هناك تأخير قصير في {what}. نعمل على حلّه ونتوقع العودة
  إلى المسار الصحيح خلال {time}.

### logo.msg.working-time

- English (held): We are now working on {what}. We expect it in {time}.
- Arabic draft: نعمل الآن على {what}. نتوقع تسليمه خلال {time}.

### logo.msg.needs-you-time

- English (held): Your turn: please {step}. We carry on at once when you
  reply, and expect to finish in {time}.
- Arabic draft: دورك الآن: يرجى {step}. نواصل العمل فور ردّك، ونتوقع
  الانتهاء خلال {time}.

Do not reuse the old gated needs-you lines: they say "within a day of
your reply", which 4xm forbids for our own work.

## The time phrase `{time}`

Today `timePhrase` in `packages/worker-service/src/step-times.ts`
builds the phrase in English ("about 38 minutes", "about 1 hour 35
minutes", "a few minutes"). For Arabic it must move into the store as
lines of their own, so the gate checks the number agreement:

- 1 minute: دقيقة واحدة; 2 minutes: دقيقتان; 3 to 10: N دقائق;
  11 and more: N دقيقة. The same for hours: ساعة واحدة, ساعتان,
  N ساعات (3 to 10), N ساعة (11 and more).
- Prefix "about": نحو. Examples: نحو 38 دقيقة; نحو 5 دقائق;
  نحو ساعة وربع is NOT used; say نحو ساعة و35 دقيقة.
- No numerals-in-words; write the digits, left to right inside the
  right-to-left sentence, as the other client lines do.
- When no work is ahead: بضع دقائق.
- The web build bar has its own Arabic (me.jobProgress, in
  `apps/web/src/messages/ar.json`): those lines avoid the agreement
  problem with "الوقت المتبقي بالدقائق: نحو {n}" and "{h} س و{m} د".
  After the gate batch they can use the phrase builder above.
