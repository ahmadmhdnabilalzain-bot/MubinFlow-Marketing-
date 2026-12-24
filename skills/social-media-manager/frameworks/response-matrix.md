# Response matrix: who answers what

## When to use

Use when writing `community-rules`, when automating replies, and when
an inbound item does not fit a rule. The matrix decides three things
for every inbound item: who may answer, how fast, and what the answer
may contain. Do not use a matrix row to answer a complaint with a
fixed reply; complaints always get a written, specific answer.

The agency answers only under ads management (4uo): within 15
minutes, any hour, from the client's reply sheet, on Meta channels,
never WhatsApp. The windows below are for what the client's own
people answer [judgment].

## Handler levels

- L0 machine alone: the reply is sent after the automated checks only.
- L1 machine drafts, you check and send.
- L2 you write the reply.
- L3 client contact decides or answers (for example Dr Reem, Khalid).
- L4 Account Manager, with the client's expert or counsel.

## The matrix

- Praise, thanks, emoji only: L0. A short, varied reply; never the same
  line twice in a day. Window: 24 hours [judgment].
- Factual question the pack or brand FAQ answers (opening hours,
  location, price listed publicly): L0 if the answer is in the
  approved FAQ and carries its date; else L1. Window: 2 hours in
  business hours [judgment].
- Price negotiation, quote, booking: L2; move to DM or phone. Window:
  1 hour in business hours for services with urgency (air-conditioning
  breakdowns) and 4 hours otherwise [judgment].
- Complaint, service failure: L2, then L3 if money, safety or a repeat
  customer is involved. Acknowledge within 1 hour in business hours,
  resolve or give a date within 24 hours [judgment].
- Medical, legal, tax or financial question: L4 only. The public
  reply says a professional will contact them privately, and gives
  no opinion. Never L0 or L1.
- Allergy, illness or food-safety report (a café, a restaurant, a
  roaster, a hotel, a cream or any product people use): handler L2 at
  most for the acknowledgement, never a machine answer beyond "we are
  sorry; a named person will contact you by <hour>". Rate it on the
  [crisis severity ladder](crisis-severity.md): a first report is
  ladder level 2; a second report of the same product or place within
  seven days is level 3; a child, a hospital visit, or a press,
  regulator or lawyer word is level 4 [judgment]. Minutes from the
  first report (T0): safe-stop your posts and paid at T0+5; at level 2
  alert the client contact and the Account Manager inside 2 hours; at
  levels 3 and 4 hand it over at once, marked urgent: the client's
  named person gets an app alert and an email in the same minute,
  repeated every 15 minutes until answered; tell the Account Manager
  (at level 4 also the managing director); details are asked privately,
  never in public; no cause, no reassurance, no refund in public; keep
  the batch details and date; log it. Handler levels (L0 to L4) and
  ladder levels are different scales: write which.
- Rumour or false claim about the client: L3 decides; if the claim is
  false and checkable, one factual public reply with evidence, then
  stop.
- Troll or hostile: apply the moderation rules; do not argue.
- Spam, scam links, impersonation: hide or delete, report; L0 may do
  this when the rule list names the pattern.
- Press, regulator, lawyer, threat, self-harm, child safety, data
  leak: L4 immediately; stop public replies,
  except the emergency-number line to a person in danger; see the
  [crisis severity ladder](crisis-severity.md).
- Competitor mention: L2; never disparage; answer facts about our
  own offer only.
- Employee or supplier posting publicly: L3.

## Hide, delete, block

- Hide (visible to the author only): off-topic abuse, spam, profanity
  past the filter, personal data about others.
- Delete: only content you own the right to remove (your own
  channel) and that breaks the rules; log it. Do not delete criticism
  because it is critical.
- Block: repeated abuse after a documented hide; threats; scams. Keep
  the evidence in the `engagement-log`.
- Report: impersonation, threats, illegal content, intellectual
  property.

## Worked mini-example

A comment under a Sahaab laser reel: "Does this work on dark skin?
I'm worried about burns." This is a medical question: L4. Public
reply (Arabic and English): thanks, a clinician will message you
privately today, general information is not a substitute for a
consultation. Log it, send Dr Reem the thread and the username; no
machine reply, no opinion, no "yes it works".

What "hide" does differs by platform (read 2026-12-14):

- Instagram: only the commenter and the account see a hidden comment;
  the commenter is not told; it still counts in the comment total;
  manual hiding works in the mobile app, on your own posts only; the
  offensive-comment filter is on by default and Hidden Words takes a
  comma-separated list of words, phrases, numbers and emojis. [S20307]
- Facebook Page: the commenter and their friends still see it, replies
  are hidden with it, and each reply is hidden on its own. A person
  with Task access cannot hide comments; Facebook access is needed.
  [S20308]
- YouTube: no hide as such; a comment is held for review (Basic,
  Strict, Hold all) for up to 60 days in Studio, and a hidden user's
  comments never reach Studio. Blocked words, links and hidden users
  apply to the whole channel, not one video. [S20309]

## Failure modes

- Over-hiding: customers read hidden criticism as censorship if it
  becomes known; hide only by written rule.
- Reply loops: an auto-reply answering another auto-reply. Cap the
  machine at one reply per thread.
- Template replies to complaints: visible as such and quoted back.

## Platform limits on who may answer (read 2026-12-14)

- Automated replies on Instagram and Messenger run through the
  platform's own tools; the community pack's
  [Instagram controls][ic] holds the limits. A matrix row set to L0
  is valid only where the tool can send that reply; check first.
- A reply to a public comment is public: an L4 row's wording ("a
  professional will contact you privately") must not name the person,
  the service or the condition.

## Advanced method: the matrix audit

Each month take 20 replies at random, one row at a time, and mark: was
the row followed, was the window met, did the reply carry only what
the row allows. Rows with more than one miss in 20 are rewritten or
moved up a level. A matrix never audited drifts to whatever the team
finds easy.

## Traps

- One reply template used on L0 praise so often it reads as a bot.
- A price quoted in a public reply because "it is on the website".
- An L0 reply to a question whose FAQ answer is out of date.
- Mixing handler levels with ladder levels in a report.
- Giving an agency Task access on a Facebook Page and expecting it to
  hide comments: it cannot; plan the access role first. [S20308]

## Choosing

- A public factual question with a dated FAQ answer: L0. Not L2.
- A complaint with a refund in play: L3. Not a template.
- A clinic question about a symptom: L4 and a private route. Not a
  helpful tip in the comments.
- A hostile comment with no complaint in it: the community pack's
  moderation ladder. Not a matrix row.

[ic]: ../../community-manager/frameworks/instagram-controls-and-spam-folder.md
