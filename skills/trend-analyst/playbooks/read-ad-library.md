# Playbook: read the Meta Ad Library for a teardown

Verified: 2026-12-10

## Trigger

A new client; a monthly competitor audit; the creative director or the
performance lead asks "what are rivals running?"; a launch needs
format and angle ideas. Output: a teardown note of ten rows or fewer,
fit for `trend-watch` or a creative brief.

## What the Library is, and is not

- It lists all active ads across Meta technologies, and active public
  branded content that carries a paid-partnership label [S22].
- Branded content in the Library is searchable by Page or by Instagram
  profile (pick Facebook or Instagram and a date range). It shows the
  creator, the brand partner, the post type, the date and a link, for
  content made on or after 17 August 2023 [S34605]. It shows no spend,
  reach or targeting: "not given", never zero. A creator post without
  the paid-partnership label is absent, so absence is not proof of no
  deal.
- Anyone can search it by term, name or Page, and download searches
  when logged in to Facebook and agreeing to its terms [S22].
- Ads with age-restricted content, such as alcohol or gambling, are not
  shown to people who are underage or logged out [S22]. The agent does
  not log in: say in the note that these may be missing.
- The report and the API cover social-issue, election and political
  ads [S22]; a UAE commercial ad has
  no reach or spend figure there. State this at the top of every note:
  "ads seen running, not ads that won".

## Inputs

`research-dossier` (the client's rivals and sector), the client's own
Page, the audience and the month.

## Steps

1. List three to five rivals plus one adjacent brand outside the
   sector. Done when each has a Page name and a Page link.
2. Search each Page and the sector's key terms in Arabic and English,
   on the public pages with `web_read`
   (ScrapeCreators is held, 4ic).
   Done when the date and the search terms are recorded.
3. Record each ad with: start date, platforms, format, hook (first line
   or first three seconds), offer, call to action, language, and the
   landing page. Done when the row can be read without the image.
4. Name the format with the creative director's format list
   (creator to camera, founder note, native look-alike, us versus
   them, offer, and so on). Done when each row has one format.
5. Mark the signals [judgment]: an ad running for many weeks; many
   near-copies of one ad across audiences or placements; a new
   format used by several rivals within a month. Each is a test idea,
   not a result.
6. Compare to the client: what do rivals say that the client does not,
   and what does no rival say? Done when one gap is stated.
7. Write what you would test, in order: format, then angle, then
   polish (the creative director's format-first ladder).
   Done when the three tests each have a metric.
8. Screen anything you would borrow: no copying of words or images;
   claims need the client's own proof; check the format flags in the
   compliance pack. Done when each borrowed idea has a flag status.

## Decision points

- A rival ad runs for months with one version: possibly a steady
  performer, possibly neglected. Do not call it a winner [judgment].
- A rival shows a before-and-after or a price anchor: report it with
  its risk flag; it may be non-compliant [S22].
- No rival's ad is seen in the library: say so ("not seen"); widen to the
  adjacent brand and to other platforms' own libraries.
- The client says "copy the leader": give the principle and the swap
  test, not the execution.

## Cadence

A monthly competitor audit and a two-weekly look at the client's own
campaigns [judgment]. Re-read a rival's Page before each launch; ads
disappear when they stop.

## Failure modes

- Reporting counts of ads as if they were share of voice.
- Treating a long-running ad as proof it works.
- Saving screenshots without dates, so no one can check them later.
- Reading only English ads in a bilingual market.

## Effort

Two hours for the first audit of five rivals; 45 minutes monthly.

## What was and was not read on 2026-12-14

The Library's own pages could not be read by this agent today: the
Meta Ad Library page answered 403, Google's Ads Transparency help URL
tried answered 404, and TikTok's library page returned an empty body
without a browser. The earlier reading of Meta's help [S22] stands and
is dated 2026-12-10. Whether each library lists UAE commercial ads was
not confirmed by a page read: search for the rival with the country
set to the UAE, and write "not shown" if nothing returns. Do not
assume another country's library coverage applies [unverified].

## Traps

- An ad's start date is not its launch of a concept: a rival may
  re-upload. Compare creative, not date.
- Dynamic and catalogue ads show as many cards: count concepts.
- Active status can mean one old ad kept on; recheck weekly for four
  weeks before calling anything long-running.
- No ad found means "not seen in this library", never "no ads".

## Choosing

- Sector with heavy social ads (retail, property, food): Meta first,
  then the platform libraries the rival uses. Count concepts.
- A brief on search-led rivals (clinics, legal, travel): add Google's
  transparency tool for the rival's name; ads there are text-led.
- A brief that asks "what wins": no library answers it. Use the
  client's own tests ([budget](budget-and-measure-a-trend.md));
  the teardown only feeds test ideas.
- A new category with no rivals: read adjacent brands and other
  platforms, not a bigger single-platform audit.
