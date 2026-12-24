# Questions J5: community channels, tools and insight

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-14. Expert items are marked (expert).
Selection items are marked (selection).

### Q1
Which verification levels does the Discord API list, and what do we start a
  brand server on?

Expected: Five: none; verified email; account over 5 minutes old; member over
  10 minutes; verified phone. Start at level 2 or 3; level 4 only for prize or
  money servers.

File: library/j5/discord-setup-and-moderation.md Safety layer

### Q2
Why must a moderator never hold Administrator on Discord?

Expected: Administrator bypasses every channel overwrite; moderators get
  Moderate Members and Manage Messages only.

File: library/j5/discord-setup-and-moderation.md Safety layer

### Q3
How do you test an AutoMod list before trusting it?

Expected: Run it in alert mode on a week of real messages or 100 past
  comments; count wrongly hidden (under 2 percent) and missed.

File: library/j5/moderation-settings-by-platform.md Test

### Q4
What does Telegram privacy mode do, and which bot needs it off?

Expected: On: the bot sees commands aimed at it and replies to it. Off: it
  sees all messages except other bots'. A moderation bot needs it off.

File: library/j5/telegram-groups-and-bots.md Bots

### Q5
When do you use a join-request invite link on Telegram?

Expected: For any group with a prize, price or promo; admins approve by
  reading name and bio against the rules. One link per campaign.

File: library/j5/telegram-groups-and-bots.md Invite links

### Q6
Slack: who sees a message in a private channel?

Expected: Only its members; public channel messages show in workspace search.

File: library/j5/slack-communities.md Channel design

### Q7
A client with 120 active customers wants a forum. Answer?

Expected: No: a forum needs about 500 members and a person 5 hours a week; use
  WhatsApp or a group.

File: library/j5/forums-discourse.md Choosing

### Q8
When does a ticket system earn its cost?

Expected: When two or more people answer and a missed reply has a price; below
  that a sheet.

File: library/j5/ticketing-routing.md

### Q9
What does YouTube let a moderator set a comment to, and what happens to
  replies if a top comment is rejected?

Expected: Held for review or rejected (not published); rejecting a top-level
  comment hides its replies.

File: library/j5/inbox-suites-and-studios.md YouTube Studio

### Q10
What opens a WhatsApp 24-hour window and what resets it?

Expected: A user message or call; each new user message or call resets it.
  Outside it only approved templates go out.

File: library/j5/whatsapp-business-setup.md Cloud API

### Q11
What must a code book hold for each code?

Expected: Name, one-line meaning, two examples (Arabic and English), one near-
  miss.

File: library/j5/comment-coding.md Code book

### Q12
What sample size for the agreement check, and the pass mark?

Expected: 50 items drawn at random across channels; kappa of 0.6 or more.

File: library/j5/comment-coding.md Agreement

### Q13
A tool scores sentiment on a Gulf client's comments. Can you report it?

Expected: Not unchecked: hand-score 50; over 15 percent disagreement means
  report hand-coded shares.

File: library/j5/value-narrative-and-spot-checks.md Spot-check

### Q14
What goes first in a rumour correction?

Expected: What is true, in one sentence, then proof, then where to ask; never
  the claim as a headline.

File: library/j5/rumour-correction.md Correct

### Q15
Review dates for answer-bank entries?

Expected: 30 days for price, hours and stock; 90 days for policy.

File: library/j5/answer-bank.md Keeping it true

### Q16
What shifts in Ramadan moderation?

Expected: Cover moves to evenings, tone quieter, offers framed for iftar and
  suhoor; no jokes about fasting.

File: library/j5/seasonal-moderation.md The year

### Q17 (expert)
Kappa is 0.54 on a 50-item sample with 78 percent agreement. What now?

Expected: Do not code the set; find the confused pair, add a near-miss to the
  code book, recode that pair, recheck.

File: library/j5/comment-coding.md Agreement

### Q18 (expert)
Why is a Discord rule with wildcard stems like *ana* dangerous?

Expected: It blocks innocent words; test in alert mode on real messages first.

File: library/j5/discord-setup-and-moderation.md AutoMod

### Q19 (expert)
A bot was invited to Discord with Administrator 'to make it work'. Explain the
  risk and the fix.

Expected: Anyone holding the bot token can do anything the role can; replace
  with the few permissions its job needs.

File: library/j5/discord-setup-and-moderation.md Safety layer

### Q20 (expert)
The tool says kappa is undefined. Why, and what does it mean?

Expected: One label only, so chance agreement is 1; the sample has no variety:
  draw a better sample.

File: library/j5/comment-coding.md Agreement

### Q21 (expert)
A hand-off after hours reaches a customer whose window closed. What can you
  send?

Expected: Only an approved template, which is a release to a real person; then
  wait for the client's release.

File: library/j5/chatbot-handoff.md Windows

### Q22 (expert)
Two Instagram comments use the same unusual wording within minutes. What do
  you check before correcting a rumour?

Expected: Coordination signal: who started it, pattern of identical wording,
  then the 30-minute fact check.

File: library/j5/rumour-correction.md Is it false

### Q23 (expert)
A client wants a sentiment score as proof of value. Reply.

Expected: Say associated with, report value moments with counts and a sample;
  the score fails on sarcasm and mixed language.

File: library/j5/value-narrative-and-spot-checks.md

### Q24 (expert)
Why are Telegram privacy settings worth re-checking after an update?

Expected: Since Bot API 10.5 a bot can change its own settings, privacy mode
  included.

File: library/j5/telegram-groups-and-bots.md Bots

### Q25 (expert)
An unowned answer has a stale price. What is the rule?

Expected: It is removed at its review date; old text retired with a date, not
  deleted.

File: library/j5/answer-bank.md Keeping it true

### Q26 (expert)
A youth-brand giveaway asks for birthdates. Judge it.

Expected: Fail: collect nothing from possible children; use a guardian route
  and the compliance pack; get the UAE fact on the day.

File: library/j5/minors-in-community.md Choosing

### Q27 (expert)
A client with 30 enquiries a day asks for a bot. Answer?

Expected: No: under 30 a person and the answer bank cost less.

File: library/j5/chatbot-handoff.md

### Q28 (expert)
A rumour claims food poisoning at a bakery. What level and what first move?

Expected: Level 3 at once; alert the client in writing; check inspection and
  batch records within 30 minutes before any post.

File: library/j5/rumour-response.md

### Q29 (selection)
A clinic wants a channel for patients. Discord, Telegram or WhatsApp inbox
  with hand-off? Why not the others?

Expected: WhatsApp inbox with hand-off: patients want a private answer;
  Discord and Telegram are public group tools.

File: library/j5/whatsapp-business-setup.md Choosing

### Q30 (selection)
A game shop with 4,000 followers wants game nights. Platform?

Expected: Discord: under-35 members, evenings, voice. Not WhatsApp (group
  size) or a forum (under 300 active).

File: library/j5/discord-setup-and-moderation.md Choosing

### Q31 (selection)
A trade body of 300 working professionals wants a community. Platform?

Expected: Slack, if members use it daily; not Discord (consumer feel) or a
  forum (needs 500 and a moderator 5 hours a week).

File: library/j5/slack-communities.md Choosing

### Q32 (selection)
A software client with 900 users wants answers found by search. Platform?

Expected: A forum such as Discourse; chat hides answers within days; needs a
  person 5 hours a week and the owner for cost.

File: library/j5/forums-discourse.md Choosing

### Q33 (selection)
An agency runs 7 brands with 3 shared staff. Native inboxes or a suite?

Expected: A suite (needs the owner): 5 or more brands with shared staff lose
  threads in native tools.

File: library/j5/inbox-suites-and-studios.md Choosing

### Q34 (selection)
A small client gets 40 contacts a week across email and WhatsApp. Zendesk or a
  sheet?

Expected: A shared sheet with the ticket fields; below the threshold a paid
  system is not earned.

File: library/j5/ticketing-routing.md Choosing

### Q35 (selection)
A month brings 220 comments. Manual or model-assisted coding?

Expected: Manual: under 500 items a month; spot-check anyway.

File: library/j5/comment-coding.md Choosing

### Q36 (selection)
A rumour reaches 12 mentions in one group. Reply in thread, pinned post or
  statement?

Expected: Reply in thread (under 20 mentions); a pinned post if it passes 20;
  a statement only at level 3 or 4.

File: library/j5/rumour-correction.md Choosing

