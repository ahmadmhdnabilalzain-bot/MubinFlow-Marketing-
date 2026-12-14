# Framework: the new-member path and the first week

Verified: 2026-12-14

## When to use

Use when a community opens, when joiners stop posting, or when the
`health` check shows an activation rate under about 20 per cent.

## The rule

Rule: a new member should do one small thing within 24 hours and a
second within seven days. The path is the welcome, one easy question,
one pinned "start here", and a human reply to the first post.
Discourse builds the same idea into software: a new member is held to
small limits and earns rights by reading and replying, and the first
step asks only for a few topics entered, posts read and minutes
reading [S8000].

Starting point (all [judgment]):

1. **Minute 0, automatic**: a welcome with the rules in three lines,
   in the language the person used to join, and one question that
   takes a sentence ("What do you bake most?").
2. **Hour 24, human**: reply to the answer by name. If no answer, one
   nudge at day 3, never more.
3. **Day 3 to 7**: invite them to the weekly habit thread; point to
   one member who answered a similar question.
4. **Day 7**: count it. Posted or reacted means activated.
5. **Day 30**: a member with no post and no reaction is quiet; ask one
   question privately, then leave them be.

When to depart: a small group (under about 30) welcomes by hand with a
voice note or a line; a forum uses a pinned "start here" topic and the
trust-level limits; a Discord server uses its own onboarding questions
and a starter role. A channel has no onboarding: it has a pinned post.
Trap: a wall of rules and links as the welcome. A new member reads
one thing; give them one thing to do.

## Run here

`node scripts/community-health.mjs health 240 60 30 4 100 25` gave an
activation rate of 13.3 per cent (4 of 30 joiners acted in seven days)
and the flags "fix the welcome" and "staff talk alone". The 20 per cent
line is the pack's [judgment]; change it only with a reason in the log.

## Language and the UAE

Welcome in Arabic and English by what the member wrote; mixed writing
is answered as in [mixed languages](../../frameworks/arabic-english-mixed.md).
Do not ask for a phone number, Emirates ID or employer in the welcome
(see compliance for personal data). Do not post a welcome that tags a
woman's name or photo without her yes; use her display name only.
Avoid prayer times and Friday midday for the human reply sweep.

## Choosing

- **Automatic welcome only**: fits a large, fast server. Why not for a
  group under 50: it reads cold and the first reply sets the habit.
- **Human welcome by name**: fits any size under about 200 joiners a
  month. Why not beyond: the reply slips past a day and the path breaks.
- **Onboarding questions that set a role**: fits Discord and forums
  with several interests. Why not for a single-topic group: more
  steps, less joining.
- **A challenge or course**: fits a skill community. Why not a
  customer-care space: it adds work members did not ask for.

## Advanced method: the activation read

Each week count joiners, joiners who posted or reacted by day 7, and
joiners who got a human reply inside 24 hours. Compare activation
between those who got a reply and those who did not. A gap shows the
human reply is the lever; no gap shows the welcome or question needs
change. Discourse's trust levels use the same logic: small limits and
rights earned by reading and replying [S8000].

## Traps

- A welcome with a wall of rules.
- A second nudge at day 4 and a third at day 6.
- A welcome in the wrong language.
- No human reply to a first post.
- Counting joins as activation.

## Choosing (additional)

- A new community: the 24-hour and seven-day path. Not a long course.
- Activation under 20 per cent: fix the first question and the human
  reply first. Not more content.
- A mixed-language group: the welcome in the joiner's language. Not
  English by default.
