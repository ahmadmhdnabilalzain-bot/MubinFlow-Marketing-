# Native insights: what each panel measures

Verified: 2026-12-14

The pack's [social metrics](../../frameworks/social-metrics.md) defines
the measures. This file says where each platform's own panel gives them,
what the panel does not give, and which traps change a reading.

## When to use, and when not

Use before a report, when two panels disagree, and when a client quotes
a number from a screenshot. Do not use it to rank platforms against each
other: each defines "view" its own way.

## What was read, and what was not

Read today: Instagram Help on insights, reels, stories [S157] [S158]
[S166] and the Edits insights post [S159]; LinkedIn Page analytics
[S10502]; YouTube audience retention and viewer groups [S10501]. The
Meta Business Suite and TikTok analytics pages are scripted and could
not be read here; for them the file names the method and tells the
agent to open the panel and copy the definition on the day. [judgment]

## Catalogue

- **Instagram**: views and viewers differ; demographics need reach over
  100; the window is the past 90 days for posts [S157]. Reels plays
  exclude replays on the reel page [S158]. Story insights hold views,
  viewers, interactions, accounts engaged and profile activity, kept up
  to two years [S166]. Edits compares up to three reels on views, watch
  time, follows and interactions, with an audience tab and a PDF
  export [S159].
- **LinkedIn Page**: content, followers, visitors, page appearances,
  competitors, employer brand and newsletter views for every admin
  role; audience segments, leader and engager insights need a paid
  Page plan (the managing-director agent approves the spend) [S10502].
- **YouTube**: the retention report shows intro (share still watching
  at 30 seconds), top moments, spikes and dips; it needs a video of at
  least 60 seconds with at least 100 views [S10501]. Spikes mean
  rewatch or share, and can also mean unclear content [S10501].
- **TikTok, Facebook, X, Snapchat, Pinterest**: not read; copy the
  definitions from the panel and date them.

## Rules: rule, start, depart, trap

1. **Quote the panel's own term and window.** Trap: "reach" in one
   screenshot and "views" in the next, summed.
2. **Screenshot with the date.** Depart: never. Trap: a number that
   cannot be re-found after the window rolls past 90 days.
3. **Export before the window ends.** Start: monthly export of every
   panel. Trap: Instagram posts insights older than 90 days are gone
   from the post view. [S157]
4. **One definition per report.** Put a glossary line under each table.

## Choosing

- **Native panel** fits a single-platform read and the first look at a
  post; it does not fit a cross-platform report, where definitions
  differ.
- **A scheduler's analytics** fit a cross-platform table; they do not
  fit a post-level diagnosis, because they pull fewer fields.
- **Platform API pull** fits a monthly series; it needs the client's
  access grant and the api-limits framework.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Every figure has a platform term, window and date; a glossary line; an
export saved; unread panels marked "not read".
