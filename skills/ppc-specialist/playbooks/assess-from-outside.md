# Playbook: assess a new client from outside

Trigger: the client brief is signed, a site address is known and no ad
account has been shared. Output: `assessment-paid`
([template](../templates/assessment-paid.md)), signed by the
performance-lead. Worked case:
[Daleel](../examples/daleel-assessment-paid.md).

Inputs: `client-brief` (goal, budget band, markets, languages); the
`site_look` tool on the client's own pages; the web search and fetch
tools; the public ad libraries of the platforms. No account, no export,
no pixel data.

Paid media is judged from the inside, so this is the shortest
assessment you write: say what the outside shows, then say plainly
what only an account would show.

## Steps

1. Read the brief and compute the break-even cost per result from the
   figures given at intake, on contribution
   ([break-even](../frameworks/break-even.md)). Done when the figure is
   in a `looked` row with `how` set to `given`, or you wrote "not
   given" and put the missing figure in `needs`.
2. Search the client's three money queries in each language, as a
   customer would, on a phone view where the tool allows. Done when
   each query has a `read` row: which adverts show, how many above the
   organic results, who is bidding, what the adverts promise, whether
   a map or shopping unit sits above them.
3. Look at the client's own page for the same query with `site_look`
   (desktop and mobile), and read the page each rival advert leads to
   (`site_look` refuses a rival's site until a signed dossier names it).
   Done when the client's page has a `seen` row for the first screen,
   the words on buttons, the form fields and the phone or chat link, and
   each rival page a `read` row.
4. Search the public ad libraries for the client's name. Done when a
   row says what was found or "nothing found on <date>"; an empty
   library is not proof there is no account.
5. Check what the page can support: a form or phone link to measure,
   a page for each service, a language match between advert and page.
   Done when each is graded.
6. Grade each finding `observed`, `inferred` or `assumed` and set its
   weight.
7. Pick the three opportunities the client would feel first. Done when
   each names the platform, the money query and what the customer sees.
8. Write `notAssessed` from the fixed list, then add what else you
   could not judge. Send to the performance-lead through the
   [sign-off checklist](../checklists/sign-off.md).

## Figures: what the host reads for you

A channel's films: read the client's own YouTube channel, and each
named rival's, with `public_read` (platform `youtube`: `account`,
`posts`, `measures`): views of a film over followers, films a week.
Where the client's social platform is linked, `platform_read` gives its
own results; account spend and results stay out of reach until an ad
account is shared.
Every figure you state is one of these, as the host computed it (the
measures: posts a week, engagement, the median and the best, each with
its count), written with its reading in a `looked` row whose `how` is
`measured` (the call and the day). Never do the arithmetic yourself. A
figure with no reading behind it is not written: say "not read" and
put what would give it in `needs`. A median of fewer than five posts
is read with care. The client's own reach and impressions come only
from `platform_read` on a linked platform, never from `public_read`.

## What the outside can and cannot show

Can show: who advertises on a query on the day you looked; their
wording; where their pages lead; whether the client's page matches
the intent; whether a number to ring and a form exist; the language
of the page against the language of the query.

Cannot show: the client's spend, history, quality scores, search terms,
conversion tracking, audiences, budgets, disapprovals or the account
structure. A tag on the page is not seen by `site_look`; do not say a
pixel is installed or missing.

## Decision rules

- An advert position seen once is a sample of one auction at one
  time. Write "on <date>, at <time>" and never "the client is
  outbid".
- Do not estimate a rival's spend or share. No outside tool measures
  it; a vendor estimate is a guess [judgment].
- If break-even cost per result is under what the market plausibly
  charges on the queries read, say so as `inferred` and make "test a
  narrow set of exact queries first" the opportunity, not "scale".
- Where the page does not hold the intent of the query (a quote form
  for an emergency query, English for an Arabic query), the
  opportunity is the page first and the campaign second; ask the
  CRO specialist's assessment for the same page before you spend.
- For a regulated sector, no advert wording is drafted here; mark it
  for the client's expert and [compliance](../../compliance/SKILL.md).

## Read on the vendor pages, 2026-12-14

- Meta Ad Library: holds all active ads across Meta technologies,
  searchable by anyone by term, name or Page. Inactive ads show only
  for social issue, election or political ads and for ads delivered to
  the UK and EU, so a UAE advertiser's ended ads are not there
  [S18813]. Age-restricted ads are hidden from people not logged in
  [S18813].
- TikTok Ad Library: covers ads shown in the EEA, Switzerland and the
  UK only, so a UAE advertiser is not in it; write "not covered", never
  "nothing found" [S18814].
- Google Ads Transparency Center: search by advertiser or website name,
  filter by serving region and date [S18815]. Whether a UAE-only
  advertiser appears under that filter was not read [unverified].
- Search results page: the ads you see are one auction on one day; a
  Quality Score or landing page rating is not visible from outside
  [S18811].

## Never claim without access

Cost per click, cost per result, return on spend, quality, share of
voice, the existence or health of tracking, what an existing account
wastes, any forecast. An inherited account is `given` at intake and
its state is `notAssessed` until a connection exists.

## Fixed `notAssessed` lines

- Account structure, spend, search terms, negatives: needs read access
  to the ad account.
- Conversion tracking and call tracking: needs the tag manager or the
  account's conversion list.
- Audience and customer lists: needs the client's consented list.
- Rival spend: no source; not assessed.
- Return and cost per result: needs tracking and a month of data.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Quality gate

Three or more findings; each `observed` one rests on a looked row; the
break-even is given or its gap is named; no cost per click or return
is stated as expected; each opportunity names `needs`.

## Failure modes

- A plan with budgets before the page is checked. Fix: page first.
- One query in one language. Fix: both languages, three queries.
- Treating an empty ad library as no account. Fix: say it proves
  nothing.
- A forecast "from the market". Fix: delete it.

Effort: about two hours; six to eight looks. Stop at three opportunities.

## Choosing

- Outside assessment: fits a signed client with no ad account shared
  yet, or a prospect's first call. Does not fit a client who can
  share exports; use the [audit](audit.md), which sees spend.
- Ad library read: fits finding who else buys the client's queries
  on Meta [S18813]. It cannot show the client's own spend; an empty
  library proves nothing, and TikTok's library does not cover the UAE
  at all [S18814].
- Three opportunities and stop: fits the two-hour effort. A full plan
  does not fit, because the figures it needs sit inside an account.
