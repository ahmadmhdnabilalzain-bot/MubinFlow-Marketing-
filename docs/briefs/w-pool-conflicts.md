ROLE: WORKER

# W-POOL-CONFLICTS: one answer to every question in the pool

Read `docs/briefs/attachments/lean-rules.md` first. Your topic is in the
message that started you. Do the work yourself, start no sub-sessions, skip
any plugin set-up prompt. Never read `HANDOVER.md`.

## The rule (5az)

The owner: "seems like we have to audit the pool. clearly there are many
issues"; "so lets start with conflicts first". And: "i have been sharing
alot for the past 2 weeks. i cant remember everything": so nobody asks him
what he said; it is looked up. An agent that asks the pool a question must
get one answer. The pool is about 5,000 guides: conflicts hide between
packs, so each lane follows one topic through ALL of them.

## Who wins

1. The owner's own words, the newest first (`LEDGER.md`; word for word in
   `docs/history/chat*.md`). You may read both for your topic.
2. For how to use a model: its maker's own page, read this month. For a
   website: the finished studies
   (`docs/briefs/attachments/study-sources.txt`).
3. The official page of a platform, law or tool, read now with its date.
4. A pack line with a source, then one without.
Two of the owner's own decisions that meet each other, or one of them that
a study or maker contradicts, are never settled by you: list both, quoted,
with your recommendation.

## Topics

- `owner`: every rule, wish, file, link and guide he gave since 6 December.
  Go through every owner message in the chat files in order, and every
  ledger entry. For each: what he said (short quote, date), the ledger
  number, where it stands in the pool, whether a call opens it, whether a
  check holds it; or "lost". Then: which of his decisions replace or meet
  each other. Everything he shared (links, tools, films, guides): used,
  left out and why, or forgotten.
- `films`: models, settings, sizes, frame rates, lengths, cuts, writing of
  requests, sound and loudness, captions, titles, finishing.
- `people`: people in pictures and films, casting, skin, clothes, faces,
  photographs, brand looks, product pictures.
- `websites`: 3D, motion, speed and size limits, layout, menus, phones,
  forms, what is refused as a look.
- `platforms`: each social platform's sizes, lengths, limits, captions,
  hashtags, links, best times, what the algorithm is said to reward.
- `ads`: goals, budgets, bidding, targeting, tests, figures and benchmarks.
- `words`: copy, tone, claims, Arabic, headlines, calls to action, banned
  words, lengths.
- `service`: order steps, packages, prices, rounds of change, approvals,
  times, reports, who does what.
- `design`: logo, type, colour, spacing, print, kits, templates, cards.
- `found`: search, AI search, email, WhatsApp, shop, analytics, privacy.
- `uae`: law, licences, calendar, holidays, media rules, compliance.

## Do

1. List the questions of your topic an agent would ask ("how long is a
   reel", "how many words a second"): aim at all, not at a sample. Search
   every pack, card, template, rule, checker and limit in code for every
   answer given. Read the passage around each; a word search alone finds
   words, not meaning.
2. For each question with more than one answer: every place (file, line,
   what it says), the answer that holds, its authority with address and
   date, and what each other place becomes. A difference with a good reason
   (another platform, another kind of piece) is not a conflict: write the
   condition into both lines.
3. Look also for lines that are out of date, that name a tool or model we do
   not allow, that say something was not read, or that forbid what the
   owner asked for.
4. File `org/settled/<topic>.json`: question, the answer, condition,
   authority, date, places. Neutral wording: what holds, not what was
   weak. English; no client names, figures or secrets.
5. Do NOT mend packs in this round. The lead reads the list first and the
   owner is told; the mending is the second round, with a check that fails
   when a place says otherwise again.

## Report

To session_013JoX2gufpA9B8Vif9hnGGA with send_message: questions looked at,
conflicts found, the twenty that change our work most (both sides quoted in
one line each and which wins), and what only the owner can decide. Say
which packs you read whole and which you only searched: no claim of "all"
without that.

Branch `claude/w-conflicts-<topic>`, from `claude/adoring-rubin-ijyjx6`;
push only there, open no pull request. Time: the first list (the conflicts
that change our work most) is pushed and reported within 25 minutes, the
whole topic within 60. Most important questions first.
Checks: `node tools/check-lines.mjs`, valid JSON, every place's file and line
exists.
