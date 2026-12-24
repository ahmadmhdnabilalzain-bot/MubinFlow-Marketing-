# Template: trend-watch

Produced by the Trend and Culture Analyst, every week, for each
client with a signed research dossier. The Marketing Strategist
reviews it; the Account Manager signs it off. The Social Media
Manager, Creative Director and Copywriter read it. Playbook:
[weekly trend watch](../playbooks/weekly-trend-watch.md). The whole
structure sits in the block below.

```
# Weekly trend watch (`trend-watch`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `trend-analyst`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `research-dossier` v<n>;
  `trend-watch` v<n> of last week when it exists
- Reviews: `marketing-strategist`: agree | change | object, YYYY-MM-DD
- Sign-off: `account-manager`, YYYY-MM-DD

## Window
- Dates read, first day to last, in Gulf time; the week's number.
- Sources read, one line each: source, day read, count of items or
  accounts, and what it could not show.
- Sources not read, one line each, with why. A gap, never a zero.
- The rules used to call a thing rising, with their numbers.

## Rising
- A row in the artefact's `rising` names `met`: the rules met (search,
  posts, strength, list), two from two kinds of source; posts and
  strength are one kind. Anything less is a sign: watch, not rising.
- One entry per thing, at most 7, ranked by fit then speed. Fields:
  What (the thing, in its own words and Arabic where it has them);
  Kind (sound, hashtag, format, subject, search, video); Where seen
  (platform, place, language, and the group using it); Figures it
  rests on (ratio or rank move, the counts, the span, `notRead`);
  First seen (YYYY-MM-DD); Stage (seed, rise, peak, fade); Fit (yes,
  partly, no, and the tests passed and failed); Risk (the gates and the
  size); Rights (cleared, not cleared, not known); Call (ride,
  adapt, calendar, watch, pass); By (date and hour in Gulf time on every
  call: the release hour for a ride, the brief hour for adapt, the
  approval hour for calendar); Re-read (for a watch call: date and hour
  in Gulf time, never "soon", at most 7 days ahead for a seed and 3 for
  a rise, with who reads it, and the one figure (ratio or count) that
  moves it to a ride; when it comes the row moves to a ride, to
  `passed` or to a new re-read, and says so).

## Passed
- Things that were fashionable and are not for this client, one entry
  each: What; Why (stage, fit failed, gate red, or the screen's
  question); Last seen rising (YYYY-MM-DD). Include things stopped by
  the sensitivity screen.

## Slots
- One entry per open slot of the calendar this week or next, at most
  5: Slot (day, platform); Idea (one sentence, in the post's
  language); Thing used (a row of Rising or a moment); Why it
  fits the pillar; What the leaders post and what this does that
  they do not; Make time (hours); Language.

## Moments
- The Emirates' calendar for the next 30 days: Date (or window, with
  "estimate" where the moon sets it); Moment; Kind (fixed, rule,
  moon, announced); Source and day read; Meaning for this client;
  Open slot used or "none"; Care (tone or rule).

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `social-media-manager` | <place rides and slots> | <YYYY-MM-DD> |
| `creative-director` | <judge the rides and the slot ideas> | <YYYY-MM-DD> |
| `copywriter` | <write the lines, in their language> | <YYYY-MM-DD> |
```

Fill every field; write "Not known:" and how it will be found where a
value does not exist yet. An entry of Rising always has a Call and a By. Every
row with the call watch has a Re-read.
