# Playbook: monitor trends and conversations

## Trigger

Weekly, and whenever a major event happens. Output: up to three
content suggestions in the `social-report` with a recommendation to
ride, adapt or skip.

## Inputs

`content-pillars`, `brand-guidelines`, `creative-direction`, list of
competitors and category terms in Arabic and English.

## Sources and their limits

- Google Trends shows relative search interest scaled 0 to 100 for a
  sample of searches; low volumes show as 0. [S7] Use it for timing and
  seasonality, not size.
- Platform trend surfaces (TikTok's, Instagram's audio page, X's
  trending list) are the fastest signal; none has a public API worth
  relying on; read them on the public page and through
  `packages/listening` (the ScrapeCreators pack is held, 4ic), and where
  neither reaches a surface, mark it "not available". [judgment]
- Paid listening tools exist (Brandwatch, Meltwater and others); check
  Arabic coverage before proposing one (buying is the owner's decision):
  Brandwatch's product page lists no
  Arabic in its language selector [S8]; Meltwater
  offers an Arabic interface but the page does not list Arabic search
  coverage. [S9]
- Meta Content Library is for academic and non-profit researchers, not
  commercial listening. [S6]

## Steps

1. Scan: ten minutes a day on each active platform's trending items and
   the client's own mentions; once a week check Google Trends terms.
   Done when notes are in the working doc.
2. Filter each item by four tests: relevant to a pillar; safe (read the
   top 20 posts); the brand's voice; the team can make it in 48 hours.
3. Classify: ride (post within 48 hours), adapt (fold into planned
   content), skip.
4. Write the suggestion: item, why now, what we post, owner, deadline
   and the risk.
5. Send to the Account Manager for sign-off; a post outside a released
   calendar also needs the client's release, or the fast lane below.
6. After posting, log the result against the planned median. Retire
   trend types that did not beat median in three tries.

## Fast lane

The client approves a short list of trend types in advance (format
templates, seasonal hooks) and the client releases it as a standing
release with limits, an owner and an end date. A ride inside it needs
only the Account Manager's sign-off.

## Decision points

- A trend tied to tragedy, politics or religion: skip.
- A trend that needs the brand to change its voice: skip.
- A sound from a restricted library: use the cleared version. [S88]
- Regulated sectors: skip trend formats that imply outcomes.

## Failure modes

- Late: a trend more than five days old looks like a miss; skip.
- Auto-posting about trending topics: X prohibits it. [S36]

## Effort

One hour a week plus rides.

## Advanced method: the weekly three

Keep to three suggestions a week, each with item, why now, what we
post, owner, deadline, risk and the fit-test answers. A week with no
item that passes sends nothing; a long list teaches the team to
ignore the report. Keep a log of rides with the result against median
and retire trend types that failed three times.

## Traps

- Reading only the platform's trend page and missing local creators.
- Proposing a listening tool before checking Arabic coverage [S8][S9];
  buying is the owner's decision.
- Joining on a restricted sound [S88].
- A trend suggestion that arrives after the trend's window.
- Posting outside a released calendar without the fast lane.

## Choosing

- A fast-moving consumer account: daily scan, fast lane. Not a weekly
  scan.
- A regulated client: format trends with true content, or skip. Not
  audio trends.
- A trend tied to tragedy, politics or religion: skip. Not adapt.
- A trend needing a voice change: skip. Not rework the voice.
