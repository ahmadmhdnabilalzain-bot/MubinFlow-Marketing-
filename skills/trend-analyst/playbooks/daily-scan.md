# Playbook: the daily scan

## Trigger

Every morning Gulf time, and again when news breaks. Output: working
notes (a short internal list), not a document. A sign that needs a
ride the same day is sent to the account manager at once.

## Inputs

The client's term list in Arabic and English; the named accounts; the
open ride rows of `trend-watch`; the sources the product can read.

## Steps

1. Read the video chart for the region and the trending list for the
   place where the product has them
   ([sources and limits](../frameworks/sources-and-limits.md)).
   Done when titles and ranks are noted with the day, or "not read".
2. Run search interest for the client's term list, 7 days against the
   28 before, English and Arabic, region UAE. Done when each term has a
   ratio or "below the floor"
   ([what rising means](../frameworks/what-rising-means.md)).
3. Read the trending hashtags and formats the product has a route
   for (TikTok region feed, Instagram `search/popular`), for the
   client's industry. Done when new names
   are noted with first-seen dates.
4. Check the open ride rows: has the thing moved to peak or fade?
   Done when each has its stage updated.
5. Check the news for anything the sensitivity screen would stop,
   and for the dates in the moments table that moved
   ([moments](moments-next-30-days.md)). Done when you have written
   "nothing" or the item.
6. Decide: sign for the weekly note, or an alert. An alert is for a
   thing that fits and whose window is under 3 days, or a stop. Each
   carries a "by" hour in Gulf time; a sign carries a re-read date.

## Breaking news

When UAE or regional news breaks, read the news the same hour with the
queries in the [social-listening](../../social-listening/SKILL.md) pack,
file `arabic-news-monitoring`, and thresholds in `crisis-thresholds`.
Run the [sensitivity screen](../frameworks/sensitivity-screen.md) first;
a tragedy starts the hold-and-phone route there. Lists with a tool
read (ScrapeCreators feeds and search, ad libraries by Page id or
domain) are read by the agent and recorded with the day. Lists with
none (the TikTok Creative Center industry list, sounds for the
Emirates) are recorded "not read", never zero. News that breaks at
07:40 for a 09:00 note: run the reads at once, record what came back
and mark the rest "not read" in the note.

## Alert

One short message to the account manager: the thing; the figures;
why it fits; the window; what is needed from whom and by when. Never
more than 120 words.

## Decision points

- A sign alone is never an alert.
- A stop (mourning, crisis) is always an alert: pause rides.
- A sign seen on one platform only stays a sign.

## Failure modes

- Alert fatigue: more than two alerts a week for one client means
  the thresholds are too low; raise them and say so.
- Missing a quiet rise: log every sign with its date; the weekly
  note counts them.
- Recording personal names from replies: keep counts and themes only.

## Effort

20 minutes a day a client for up to three clients; shared sources
are read once for all.

## Method notes, read 2026-12-14 [S12900][S12907]

- Search interest is a sample, scaled 0 to 100, with noise added that
  shows most on low queries [S12900]. A one-day jump on a niche term
  is never an alert alone.
- Save the CSV export of each chart with its date [S12907]; compare
  from the saved file, not from memory.
- The daily scan reads the same terms in the same order every day, so
  that a change is the world's and not the reader's.

## Choosing

- One client, one season: run the full six steps; 20 minutes.
- Three or more clients: read shared sources once, then each client's
  terms; do not repeat chart reads.
- A quiet week: log "nothing" with the sources read; an empty note
  with no source list is a missed scan.
- Breaking news: skip steps 2 and 3, run the screen and the news
  read first, then resume.
