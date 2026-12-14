# Rank tracking design

Use when setting up or judging a rank report: which keywords, which
device, where from, which language, how often, and what to do with
numbers that move without cause.

Verified: 2026-12-14.

Decision rule: a rank is a sample from one place, device, language and
time; track a fixed sample, label it, and report movement across the
sample, not single positions.

Map: choices from "Design"; Search Console from "Position"; grids from
"Local grids"; reading from "Reading"; choice from "Choosing".

## Design

1. Keywords: 30 to 150 per site, chosen from the keyword map (see
   `../../templates/keyword-map.md`), grouped by page and intent,
   with a brand group kept apart [judgment]. Add Arabic and English
   forms as separate rows; they return different results.
2. Device: mobile first for UAE consumer sites, desktop added for B2B
   [judgment]. Mobile and desktop are separate rows.
3. Location: set by the tool to the emirate or to named areas for local
   terms; one location per row. A national position for a local term
   hides what customers see.
4. Language and interface: set the search language, not only the
   keyword language.
5. Frequency: weekly for core terms, daily only where a launch or an
   update is being watched. Daily noise leads to wrong stories.
6. Fix the sample: do not add or drop rows without a note; changing
   the sample changes the trend.
7. Record SERP features owned or lost: pack, snippet, AI overview,
   images, so a position "up" is not read as traffic up.

## Position

Search Console reports position as the topmost position the property
held, averaged across queries. [S9514] One page listed at positions 2, 4
and 6 counts as 2. So average position is for trends, never an exact
rank, and it moves when long-tail queries enter. Use it beside the
fixed-sample tracker, not instead of it.

## Local grids

A grid runs the same search from a lattice of points around the
business (for example 5 by 5 at 500 metres). It shows how rank decays
with distance, which the factors in Google's local guidance imply
[S9500]. Starting point: 5 by 5 grid, 3 core terms, monthly; depart to
9 by 9 for a district-wide service. The paid tools that run grids need
the owner; a manual check from 5 points is a free start.

## Reading

- A move of 1 to 2 places on one keyword is noise [judgment]; act on a
  group of rows moving the same way for 3 weeks.
- Compare with clicks in Search Console before telling the client a
  story; position without clicks is a vanity line.
- When tool and Search Console disagree, believe Search Console for what
  users saw, and the tool for what you chose to watch.

Trap: reporting "average rank across all keywords" as one number; a
brand term at 1 hides ten money terms at 14.

## Choosing

- Fixed-sample tracker: fits the monthly report and update watching;
  does not fit finding new queries (use Search Console).
- Search Console position: fits trends and discovery; does not fit
  location- or device-specific questions at row level.
- Local grid: fits one profile's reach; does not fit national sites.
- Daily tracking: fits a launch or a migration week; does not fit a
  routine report.
