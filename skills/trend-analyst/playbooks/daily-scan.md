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
3. Read the list of trending hashtags and formats on the platforms a
   person can open, for the client's industry. Done when new names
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
a tragedy starts the hold-and-phone route there. Live lists the product
cannot read (TikTok Creative Center, platform trending lists, ad
libraries) are read by a person; the agent writes the list to read and
the day, and records "read by <role> on <day>" or "not read".

Default readers [judgment; the account manager confirms in the
dossier]: the Social Media Manager reads the TikTok and Instagram
lists by 08:30 Gulf; the Marketing Analyst reads the ad libraries by
12:00 Gulf; the Account Manager reads the news-alert accounts. If a
role is absent, the Account Manager names another by 08:00. News that
breaks at 07:40 for a 09:00 note: ask for the lists by 08:30, record
what came back, and mark the rest "not read" in the note, never zero.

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
