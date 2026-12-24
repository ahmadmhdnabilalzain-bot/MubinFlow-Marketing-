# Worked case: Lulu Smile Dental, a wait and a rude-reception review

> Part of the ads management service (LEDGER 4uo), not content creation.

Invented client, a dental clinic in Ajman. Method:
[clinic review replies](../frameworks/clinic-review-replies.md),
section "Strike the reviewer's own account".

## Strike the reviewer's own account

Review (2 stars): "Waited 70 minutes with my son. The receptionist was
rude and the chair did not look clean. Never again."

Step 1, strike. First draft: "We are sorry for the wait you had and
that your visit with our receptionist was unpleasant." It adopts the
account ("the wait you had", "your visit"). Apply by reading
`scripts/reply-lint.mjs` on it: it flags both phrases. Struck.

Step 2, the topic and a role. "Waiting times and courtesy at reception
both matter to us. Our patient experience team is looking at both;
please call <number>." No time, no child, no "your son", no staff.

Step 3, the hygiene line. "The chair did not look clean" is not
answered in the reply. It goes up the pass-a-matter-up route to the
clinic's medical contact inside 4 hours, with the review copy saved;
the public reply is the one above, released by the clinic.

Step 4, the script. English: `clean`. Arabic: "شكراً لملاحظاتكم. أوقات
الانتظار وحسن الاستقبال يهمان لنا، ويتابع فريق تجربة المرضى الأمرين؛
نرجو الاتصال على <number>." Output `clean`, read by the Arabic Editor.

## Finished output

- EN (26 words): "Thank you for your feedback. Waiting times and courtesy
  at reception both matter to us. Our patient experience team is looking
  at both; please call <number>."
- AR: as above.
- Hand-up logged: hygiene sentence, level 2, to the clinic contact.
- Log: class mixed, two times, who released, script result.
