# Playbook: the weekly trend watch

## Trigger

Every week, ready by Sunday evening Gulf time so that the account
manager signs it before Monday's planning. Output: `trend-watch`
([template](../templates/trend-watch.md)). A daily scan feeds it.

## Inputs

`research-dossier` (its five city leaders, the audience, the language);
`content-calendar` (open slots; the pillars); last week's
`trend-watch`; the client's brand guidelines and strategy as the
dossier cites them; the client's own account through `public_read`.

## Steps

1. Reread last week's note. For each row, set its stage again with
   [trend life](../frameworks/trend-life.md). Done when every old
   row is kept, moved to `passed` or marked "ridden" with a date.
2. Run the daily scans of the week: collect signs per
   [sources and limits](../frameworks/sources-and-limits.md).
   Done when each source kind is read or named under "not read".
3. Read the named accounts with `public_read`
   ([reading public figures](../frameworks/reading-public-figures.md)).
   Done when each account has counts and `notRead`.
4. Apply the rising rules
   ([what rising means](../frameworks/what-rising-means.md)).
   Done when each candidate has two rules from two kinds of source or
   is marked a sign for `watch`.
5. Screen each candidate with the
   [sensitivity screen](../frameworks/sensitivity-screen.md), then fit
   and risk ([fit and risk](../frameworks/fit-and-risk.md)) and
   rights ([rights](../frameworks/rights-in-trends.md)). Done when each
   row has fit, risk, rights and a call.
6. Set the speed ([speed and timing](../frameworks/speed-and-timing.md)).
   Done when each ride has a "by" date and hour in Gulf time.
7. Fill open slots ([calendar slots](calendar-slots.md)) and the
   next 30 days ([moments](moments-next-30-days.md)). Done when every
   open slot has an idea or "no fitting thing".
8. Write the note to the template. Cap Rising at 7. Run the
   [pre-handoff checklist](../checklists/pre-handoff.md).
9. Send to the Marketing Strategist for review, then to the
   Account Manager. Done when both lines show.

## Decision points

- More than 7 candidates: keep the highest fit, then the earliest
  window; the rest go to `watch` in the window section.
- No thing passes: say so. "Nothing rising fits this client this
  week" is a finding. Never fill the page.
- A row that needs the client's release: prepare it so release is one
  action; never post.

## Quality gate

[Trend-watch review](../checklists/trend-watch-review.md) passes.

## Failure modes

- A list of what is big: check every row is a rate, not a size.
- Old rows stay: check step 1.
- Riding what only the leaders do: the slot idea must say what this
  does that they do not.

## Effort

About 3 hours a week per client after the daily scans, which take 20
minutes a day. A client with an unusual field takes more in the first
week.

## Traps

- Counting a sign as a rise because it appeared in three scans of one
  source: one kind is one kind.
- Copying last week's row without a new stage and date.
- Letting the cap of 7 push out the only row that fits.

## Choosing

- Client with a daily post rhythm: the full watch; hold a fifth of
  slots.
- Client with an approval chain over 2 days: favour calendar-lane
  rows; the by hours decide.
- Client in a regulated field (health, finance): add the second
  screen to every row; expect more `passed` rows.
- A thin week: send the short note ("nothing rising fits") with the
  `watch` list, not a padded page.
