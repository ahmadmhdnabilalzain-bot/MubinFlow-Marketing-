# Playbook: schedule and publish

## Trigger

A signed-off post with final copy and visuals, inside a release, on
a content creation and scheduling account whose client connected its
accounts (LEDGER 4ul). The agency publishes through that connection at
the best UAE times ([scheduling](scheduling-service.md)); every piece
also goes out as a story. An item that cannot go through a connection
uses the [files hand-off](content-package-handoff.md). Posting is not
part of the ads management service, which makes no organic posts (4un).
Output: a live post and a `publishing-log` entry.

## Inputs

Calendar row, `copy-deliverable`, `design-deliverable`, `review-decision`,
the release, tracking links, the platform playbook.

## Steps

1. Confirm the sign-off, any client approval and the release: the
   calendar's standing release or the client's release for this post
   ([sign-off workflow](signoff-workflow.md)). No record, no
   scheduling. Done when the record link is in the calendar row.
2. Build the post natively on the platform or in the approved tool:
   media, caption per language, tags, mentions, alt text, cover
   frame, link or link-in-bio slot with UTM from the measurement pack.
   Done when the preview matches the approved artwork.
3. Check specs against the [platform specs](../../platform-specs/SKILL.md).
   Set disclosures: paid partnership, commercial content, AI label
   ([brand safety](../frameworks/brand-safety.md)).
4. Choose the method: native scheduler where it supports the format;
   a third-party tool when it supports the format and the account's
   permissions; a post by the client for stories with stickers, trial
   reels and anything the tool cannot do. Tools differ in what they publish
   directly; see [tools](../tools.md).
5. Schedule with a time zone check: Gulf Standard Time is UTC plus 4;
   tools that default to the user's location post at the wrong hour.
6. At the time: open the live post within 30 minutes; check media,
   captions, links, tags, comments on. Done when the checklist
   passes; fix by editing, not deleting, where the platform allows.
7. Log it; write the entry within one working day.
8. Read the 24-hour numbers and the first comments; add the reading
   to the log with no interpretation.

## Banked and live posts, and the approver gap

- Banked: signed off, approved and released before the day, with its
  slot and an expiry. Live: made on the day, so it needs the approver.
- Plan most items as banked; live items are those the approver's
  window and the cut time allow.
- The earliest a live item can post is the time filmed, plus the cut
  time, plus the approval window. Worked: a 35-minute cut and a
  20-minute approval means 55 minutes; a post due by 23:00 must be
  filmed by 22:05.
- The approver gap is the hours when nobody can approve (for example
  after 23:00). In the gap: only banked items run, each re-checked by
  the news check at its slot; no live item, no reply on a sensitive
  topic, no restart after a stop. Write the gap rules in the plan and
  name the deputy.
- Safe-stop still works in the gap and is the agent's own; starting
  again waits for a release when the approver returns.
- A banked item is held, not edited, if news makes it wrong. A held item
  past its latest time is never submitted again and never offered as a new
  queue entry: log it as expired; a new slot is a new piece through sign-off.

## Decision points

- A scheduled post when news breaks: safe-stop the queue and check the
  news before resuming ([crisis](crisis.md)).
- A failed publish: retry once, then give the client the files to
  post by hand, then log.
- A late asset: swap in a reserve post; do not publish a draft.

## Quality gate

The [pre-publish checklist](../checklists/pre-publish.md) passes.

## Failure modes

- Scheduler timezone error.
- Link or UTM broken: check on the live post, not in preview.
- Instagram or TikTok scheduling by API that needs a manual
  confirmation in the app: check status, not just the 201. [S4][S5]
- Publishing the Arabic caption right-to-left with a trailing
  English hashtag that flips punctuation. [S20]

## Effort

Fifteen minutes per post.

## Advanced method: the post-time proof

For every scheduled post, record scheduled time, time seen live, the
time zone the tool reported and any edit. A tool that shows a
different hour than Gulf time is recorded once and checked on the
next three posts. After a month the log shows each tool's drift and
failure rate; a tool with more than one failed publish in 30 is
replaced or restricted to formats it handles well.

## Traps

- A stickered story, trial reel or similar scheduled in a tool that
  cannot publish it: the tool silently drops the feature.
- Assuming the account's time zone is Gulf time.
- Deleting a live post to fix a typo where an edit would do.
- Scheduling a topical post a week ahead with no news check at its
  slot.
- A scheduled post in a queue after a safe-stop.

## Choosing

- A standard feed or reel the tool supports: the tool. Not manual.
- A story with stickers or a trial reel: manual, by the client's
  release. Not scheduled.
- A post due in the approver gap: banked and news-checked. Not
  live.
- A failed publish: retry once, then manual, then log. Not a third
  retry.
