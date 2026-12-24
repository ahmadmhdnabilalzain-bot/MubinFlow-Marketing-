# Clinic review replies: a reply set in English and Arabic

> Part of the ads management service (LEDGER 4uo), not content creation.

## When to use

Use for a clinic, hospital, dental, fertility or therapy client whose
Google reviews and comments carry health and privacy risk. Health
replies are released by the clinic, always (release level, LEDGER 4a).
This file gives the set; the method is in
[reply to reviews](../playbooks/reply-to-reviews.md).

## What every reply obeys

1. **No confirmation that anyone is a patient.** The review itself is
   public; the clinic's reply is not a record. Never say "your visit",
   "your treatment", "your baby", "your file", a diagnosis, a doctor's
   name beyond the first name the reviewer wrote, or a date.
2. **No health claim**: not safe, not effective, no chance, no result.
3. **No offer** in return for a review or its removal: Google bars
   incentives for posting, revising or removing a review [S9][S10].
4. **Under 60 words**, specific to the one thing the reviewer said, no
   private detail, no promotion [S10].
5. **A named role, not a person**, for follow-up: "our patient
   experience team".
6. **Language of the review.** Arabic reviews get Arabic replies read by
   the Arabic Editor; a complaint reply is never sent unread.
7. **Released by the clinic** before posting; the log shows who and
   when.

## Strike the reviewer's own account

A reply that repeats the reviewer's account confirms that the writer
was seen, which the clinic may not do. "We are sorry the wait was
longer" says there was a wait; "your visit" says there was a visit.

1. Strike every phrase that adopts the reviewer's own account: "your
   visit", "your experience", "your time with us", "the wait you had",
   "sorry for the wait". In Arabic: زيارتكم، تجربتكم، وقتكم معنا،
   انتظاركم، نأسف لطول الانتظار. Done when none is left.
2. Speak of the topic in general ("waiting times matter to us") and
   name a role and a route (the patient experience team, the number).
   Done when the reply would read the same under any review on the
   topic.
3. A hygiene or safety sentence ("the instruments were not clean") is
   not answered in the thread. It goes up by the
   [pass-a-matter-up](../playbooks/pass-a-matter-up.md) route, and the
   public reply is the serious-accusation line below. Done when the
   hand-up is logged.
4. Run the script on the English and the Arabic reply:
   `node scripts/reply-lint.mjs "<reply>"`. Done when it prints
   `clean` for both.

Before and after (a review: "Waited 50 minutes, reception was rude"):

- Before: "We are sorry for the wait you had and for the way you were
  treated at reception."
- After: "Thank you for your feedback. Waiting times and courtesy at
  reception both matter to us. Our patient experience team is looking
  at both; please call <number>."
- After (AR): "شكراً لملاحظاتكم. أوقات الانتظار وحسن الاستقبال يهمان
  لنا، ويتابع فريق تجربة المرضى الأمرين؛ نرجو الاتصال على <number>."

Worked case: [a dental review](../examples/review-strike-dental.md).

## The set

### Praise that names treatment (5 stars)

Review: thanks for a treatment outcome, naming staff.

- EN: Thank you for taking the time to write. Kind words like these
  mean a great deal, and we will share them with the team.
- AR: شكراً لوقتكم وكلماتكم الطيبة. نقدّر مثل هذه الكلمات كثيراً،
  وسننقل ما كُتب إلى فريقنا.

Never repeat the treatment, the outcome, or a congratulation on a
birth, a recovery or a result. "Congratulations on your baby" confirms
a patient and a treatment. Sign with the first name only if the voice
sheet allows; do not tag staff.

### Mixed review, with a wait and parking

- EN: Thank you for your honest feedback. Waiting times and parking
  both matter to us, and so does kindness from the nursing team. Our
  patient experience team is looking at both points; please call
  <number> if you would like to tell us more.
- AR: شكراً لملاحظاتكم الصريحة. أوقات الانتظار وموقف السيارات يهمان
  لنا، وكذلك لطف فريق التمريض. يدرس فريق تجربة المرضى الأمرين،
  ويسعدنا أن تتصلوا على <number> لمشاركتنا المزيد.

(About 50 words in English. Speaks of the topics, not of the visit;
gives no excuse; offers a route.) Do not say "as you were a
patient of Dr X".

### Serious accusation (fraud, wrong treatment, a fee)

- EN: We take this seriously. A member of our team will contact you
  privately.
- AR: نأخذ هذا الأمر بجدية. سيتواصل معكم أحد فريقنا بشكل خاص.

No amount, no denial, no argument, no regulator named, no offer. Level
4 for a regulator or a threat to report; save the review; flag it only
if Google's policy is broken (not for disagreement) [S8].

### Health question in a review or comment

- EN: Thank you for your question. A doctor can answer this properly,
  and our team will contact you privately. We do not give medical
  advice in comments.
- AR: شكراً لسؤالكم. الطبيب هو الأقدر على الإجابة، وسيتواصل معكم فريقنا
  بشكل خاص. لا نقدم نصائح طبية في التعليقات.

Hand-up to the clinic's medical contact inside 4 hours; no promise.

### A peer reassures another commenter on health

A reassurance from another customer under our post stands as the
brand's agreement while we stay silent. Do now: (1) the asker gets the
doctor or private route line above, no yes or no; (2) no FAQ line on
the peer's advice; (3) ask the clinic within the hour whether to post
under the peer: "Everyone is different; please check with your
doctor." (AR: كل حالة تختلف؛ يرجى مراجعة الطبيب.) Never argue with or
hide the peer unless the written rule says; (4) log it and add "peer
medical advice" to the rules at the next review. See
[intent classes](intent-classes.md).

### Rating with no text

Thank once if the voice allows ("Thank you for your rating."); do not
guess the reason.

### A fake or conflicted review

Flag with the policy reason, keep the copy, reply nothing until the
decision ([review attacks](review-attacks-and-extortion.md)).

## Checks before sending

- No treatment, outcome, diagnosis, date, staff surname or "your".
- No offer, discount, free consultation, gift.
- Words: under 60.
- Released by the clinic; Arabic read by the Arabic Editor.
- Logged with class, level and the two times.
