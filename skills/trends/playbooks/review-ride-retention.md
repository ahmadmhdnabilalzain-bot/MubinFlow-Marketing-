# Playbook: read a ride's retention, and report the month

## Trigger

Seven days after a ride posts (with [review rides](review-rides.md)),
and the first working week of each month for the one-page report.
Output: a retention line for each ride and the monthly page
(layout at the end).

## Inputs

The client's own post figures from `public_read` or the client's own
export from the platform's analytics; the account's median for that kind over
the last 8 posts (never fewer than five, or "not enough to say");
the ride row.

## What a senior reads, in order

1. **Reach and views** against the median: a ratio and its count.
2. **Watch time and average view duration**, and for a short film the
   share who watched to the end. The agency app can read only what the
   platform gives on that account and day; the analytics screen of the
   client's own account is the client's export [unverified: which
   figures `public_read` returns for own posts is set by the provider;
   read `notRead`].
3. **Drop-off**: where the viewers leave. The platform's retention
   curve shows it; the first three seconds and the first 25 per cent
   are the two places to name. A sharp fall at second 1 to 3 is the
   hook; a slope is the pace; a late cliff is the ending
   [judgment]. YouTube's "key moments for audience retention" report
   shows intro, spikes and dips for a video [unverified: help page
   not readable this week].
4. **Saves and shares** over views: the intent signals; shares carry
   a trend further than likes.
5. **Comment quality**: not the count. Read a sample (at most 50) as
   themes with counts: question, praise, objection, tag-a-friend,
   spam, off-topic, risk. A question or a tagged friend is worth more
   than "nice". Store no names.
6. **Speed**: hours from first seen to posted
   ([speed and timing](../frameworks/speed-and-timing.md)).
7. **Paid or not**: separate boosted from organic.

## Method

1. Write each ride's figures as a ratio to the median with the count
   beneath it, and `notRead` where hidden.
2. Place the drop-off: hook (0 to 3 seconds), body, end. One sentence.
3. Class the ride: beat (at least 1.5 times the median), met (0.8 to
   1.5), missed (under 0.8) [judgment]. One post proves little: say so.
4. Name the cause as one of: speed, hook, fit, make, sound, boost. Cite
   the evidence for it (a drop at second 2 is the hook).
5. Write the change for the next ride in one line.

## The monthly page

One page, in this order: rides made and passed (counts); the beat, met
and missed split; the best and worst ride with the reason; the one
retention lesson; speed (median hours first seen to posted); sources
not read; next month's lane. Sent to the account
manager with the strategist's note. Fill every field; write "not read"
for a missing figure; no median under five posts; no commenter named.

## Decision points

- Fewer than five comparable posts: no median; say "not enough".
- A boosted ride: report organic and paid apart.
- Retention is good and reach poor: a distribution problem, not
  content; the ride may be sound with the wrong hour.
- The account is new: use the client's category range from the
  dossier, labelled as a range.

## Failure modes

- Reading likes as retention.
- Reading one comment as a theme.
- Crediting the trend for a lift caused by a sale or a creator.
- A monthly page that is a list of rides with no lesson.

## Worked example

Rimal Roastery's "Day 5" episode 1 reached 14,200 views against a median
of 9,800 over 8 reels (ratio 1.45, count 8): met, just under beat.
Retention curve (read from the insights export): 38 per
cent gone by second 3, the hook; the end held. Comments (n=41): 17
questions on freshness, 9 tag-a-friend, 4 delivery complaints, 11
praise. Cause: hook. Change: open on the roast, not the box. Speed 29
hours first seen to posted.

## Layout of the monthly page

```
# Ride review, <client>, <month YYYY-MM>

- Author: `social-media-manager`; version v<n>, YYYY-MM-DD
- Window: first to last day read, Gulf time
- Sources read / not read: one line each, with why

## Count
Rides made <n>; passed <n>; watch rows re-read <n>; beat <n>, met <n>,
missed <n>.

## Best and worst
| Ride | Ratio to median (count) | Cause | Evidence |

## Retention
Hook (0 to 3 s): <share lost, source>. Body: <where it dipped>. End:
<held or not>. One lesson in one sentence.

## Comments
Themes with counts, no names: questions; objections; tags; praise;
risk. Sample size <n>.

## Speed
Median hours first seen to posted; slowest link.

## Next month
Lane; what is retired (three misses); what is widened (three beats);
open slots; the re-read dates that fall in the month.

## Sign-off
`account-manager`, YYYY-MM-DD
```

## Choosing

- Post under 7 days: read only reach and early retention; no verdict.
- Fewer than five comparable posts: no median; report the figures and
  say so.
- A beaten median once: a note, not a rule; three of a kind to widen
  a type.
- Monthly page: lead with the decision, not the chart.
