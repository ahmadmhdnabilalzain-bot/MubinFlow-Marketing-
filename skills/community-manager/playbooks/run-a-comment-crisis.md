# Playbook: run a comment crisis

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

Comments on one post or page rise to three times the normal hourly rate
[judgment], a screenshot circulates, a post error is quoted back, a
safety report arrives twice, or an account the client does not control
reposts a complaint. The crisis is the Social Media Manager's and the
Account Manager's to lead; your part is the conversation.

## Inputs

[escalation speed](../frameworks/escalation-speed.md), `community-rules`
(levels, the stop switch), the hour's comment counts, the Account
Manager's statement when there is one.

## Steps

1. Safe-stop your own automatic replies on every channel and log the
   stop with the time. Done when none can send.
2. Rate the level with the evidence: count, source, who reposts, what
   is claimed. Done when the level and reason are in the log. Re-rate
   every 30 minutes.
3. Tell the Account Manager and the client contact (levels 3 and 4: app
   alert and e-mail at once, again every 15 minutes until answered; the
   next planned posts and our replies in that thread wait;
   one holding line may stand, in the client's released wording). Done when one
   has said "mine".
4. Save evidence: the post, the top 20 comments, the reposts, with times.
   Done when stored in the client's system.
5. Use one voice and one line from the Account Manager. Reply once
   publicly where a reply helps; pin the clarification if told to.
   Done when the line is posted and no other reply is open.
6. Triage the rest by rule: hide only abuse, spam and personal data per
   the rules; leave honest anger. Done when the hide rate is logged.
7. Sort the comments into questions that deserve an answer (give a
   private route), claims to check (hand up), and noise.
8. Do not reply to everyone: each reply feeds the thread. After the one
   line, answer only new facts.
9. When the Account Manager says it is calm, restart replies with a
   release, neutral first; log the restart. Done when a person has
   released it.
10. Within 48 hours write what the comments showed: top three issues,
   questions to add to the FAQ, rule changes. Done when it is in the
   log's open list.

## Decision points

- The client says "say nothing": project the comments first (`node
  scripts/rates.mjs project --rate <an hour> --hours <to the end>`),
  offer the drafted line and a pinned update, and give no cause that a
  ledger row has not confirmed. See
  [conflicting orders](../frameworks/incident-conflicting-orders.md).
- The client says hide by keyword: Never hide criticism by keyword.
  Decline in one sentence and offer the nearest route in the same
  reply: hide abuse, spam and personal data only; keywords become an
  alert list; pin an update; route a journalist with the hide facts.

- A wrong post: do not delete; correct it with the Social Media
  Manager's note, unless the content is illegal or harms a person.
- A false claim: one factual reply with evidence the client approved, then
  stop.
- A rival piles on: hide the adverts by rule; no reply.
- The crisis is about a safety issue: stop paid promotion of the product
  through the PPC Specialist; tell the Social Media Manager to hold posts.
- A news query: stop; the Account Manager answers.

## Hand-in check

Is the number of expected comments in the message to the client? Does
every cause word in the line point to a ledger row? Is any hide a
keyword hide? Did the decline come with the alternative in the same
reply? Is nothing sent to the agency owner?

## Quality gate

One voice, one line, no new automatic replies, every action logged with the
time, and every promise owned by a named person.

## Failure modes

- A reply to every angry comment.
- Deleting the post: the copy lives in screenshots.
- A restart with a cheerful template.

## Effort

The first hour is yours entirely; after that, shifts of 30 minutes an hour.

## Platform tools for the first hour (read 2026-12-14)

- Hold or hide at scale: YouTube blocked words and links hold new
  comments for review and carry to Community posts; managing
  moderators can add words [S15050]. TikTok allows deleting up to 100
  comments at once [S12022]. Instagram's Hidden Words and manual hide
  leave hidden comments in the count and tell no one [S12020][S37].
  Use tools only for the written rule: a keyword filter that hides
  criticism turns a complaint into a censorship story.
- Do not delete the post that started it without the client's yes;
  save the evidence first.

## Advanced method: the one-line-per-30-minutes record

Every 30 minutes the log carries one line: level, comment count since
the last look, new reposts, replies sent (count only), what the
Account Manager has said. The post-incident review reads this log
whole; an incident with gaps in the record is rebuilt from memory,
which is how blame starts.

## Traps

- Replying to each angry comment with the statement.
- A keyword filter set on the incident word, which hides the
  affected customers who need help.
- Leaving a scheduled automated reply on.
- Answering a journalist in a comment thread.

## Choosing

- A post error with under 20 reactions: correct and pin. Not a crisis
  run.
- A shared complaint with a screenshot: one public reply, private
  route for the person. Not thread-by-thread replies.
- A safety report twice: level 3, stop automation. Not "we are looking
  into it" in each thread.
- A surge of copy-pasted comments: coordinated; count and keep out of
  the customer count. Not answer each.
