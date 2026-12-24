# Playbook: competitor analysis

Verified: 2026-12-14 (Google Trends and Auction insights help read that
day [S15700][S15701]; the Meta Ad Library and Google Ads Transparency
pages could not be read, so no setting of theirs is claimed).

Feeds the `research-dossier` and the positioning work.

Each month after this, the [competitor watch](competitor-watch.md) keeps
the set current.

## Trigger

New account, a positioning change, or a competitor move reported in the
[review cycle](review-refresh.md).

## Inputs

Artifacts consumed: `client-brief`; `research-dossier` (in progress);
`keyword-map` (rival and client rankings, when it exists).

`client-brief` (the client's named rivals), search data, ad libraries,
review pages, rivals' sites and price lists. Tools: see [tools](../tools.md).

## Steps

1. **Build the set.** Three groups: direct rivals the client names;
   rivals that win the client's head searches (check the first page for
   five queries in English and Arabic); and the non-obvious alternative
   (doing it in-house, a friend, a marketplace). Keep five to eight.
   Done when each has a one-line reason for inclusion.

   **For a client whose work is social media or ads** the set is the top
   five rivals in the client's city, same line of business, each with a
   verified Instagram account. A new social-media client gets no search:
   the stored list is used ([watch](competitor-watch.md), Trigger).
   Otherwise choose by evidence:
   1. Write the product kind in one line from the client's own site
      (what is sold, to whom). Same line means the same product kind,
      not merely the same audience: for a baby furniture shop the set is
      beds and furniture sellers, not toy shops.
   2. Collect candidates from evidence, not memory: the first page of
      five head queries in English and Arabic, marketplace and map
      listings for the product kind, each ad library, and the client's
      own named rivals. Keep only businesses that sell in the client's
      city (AED prices, an address or delivery there).
   3. Rank by evidence and write the numbers: first-page presence,
      review count and rating, brand-term search interest, the count of
      active ads, and the count of listings. The top five by that
      ranking are the set; a rival included on a hunch is dropped.
   4. Verify the Instagram account: the handle is linked from the
      rival's own site or listing, the name and contact details match,
      the account is the brand's (not a fan, reseller or personal
      page), serving that city, and has posted in the last 30 days.
      Record the address and the date read. A rival with no account that
      passes is replaced by the next on the ranking, and the dossier
      says so.
   5. If fewer than five qualify, say how many and why; never pad with
      the same audience in another product kind.
   Done when five rivals each show the ranking numbers and a verified
   account address, or the shortfall is stated.
2. **Map the offer.** For each rival record what is sold, price or price
   signal, guarantee, booking route, hours and speed to respond (only
   as its pages state it). Never phone or message a rival; see
   [pretext](competitor-watch.md). Done
   when a side-by-side offer table exists with the client in it.
3. **Map positioning.** Read each home page, top ads and bio. Write the
   promise in one sentence each, then place them on two axes chosen from
   what customers trade off (for example price against specialism).
   Done when the map shows an occupied and an open space and you can say
   why the open space is open.
4. **Measure share of search.** Count brand-term search interest for the
   client and rivals over 12 months in the market (Google Trends
   index, or Keyword Planner volumes) and compute each brand's share of
   the group total ([media planning](../frameworks/media-planning.md)).
   Done when you have the share and its 12-month direction.
5. **Review live ads.** In the Meta Ad Library and Google Ads
   Transparency Center, list each rival's active ads, formats,
   offers and how long ads have run. Long-running ads suggest
   profitable ones; label it inference. Done when you have the top
   three themes and offers per rival and the count of active ads.
6. **Read reviews.** Sample 30 reviews per rival (low and high). Code
   the praise and the complaints by theme. Done when you can name what
   customers love and hate in the category.
7. **Check search presence.** For the head terms, record who ranks
   organically, who runs paid ads and the Business Profile rating and
   review count against the client's. Done when you have a presence
   grid.
   **Then the leaders, in figures.** Fix the client's field, grade and
   city with the field library; find candidates through the maps
   source; confirm each on its own pages; read each leader's public
   accounts for 90 days with `public_read` (`account`, `posts`, then
   `measures`); and set down for each the followers, posts a week by
   kind, engagement, the best pieces with their address and what its
   site offers. Quote only the host's figures, each with its reading.
   Name five, always. Draft the dossier early with the candidates and
   their websites, so that `site_look` may open each leader's own
   pages: look at its home page and one service page, and read its
   linked profiles. Fewer than five confirmed: widen by the library's
   rule (the speciality, then the city, then the country) and by web
   search until five are confirmed, and keep the `trail`: every
   business considered, how far the search had widened, confirmed or
   set aside, and why. Only where the trail shows at least twelve
   considered may fewer than five stand; the host refuses the dossier
   otherwise. Figures are needed for a platform only where
   a source can read public accounts now for this client: Meta only
   with the client's own link, the provider only with its token stored,
   Google for YouTube with its key. Where none can, name the leaders
   found on the web and in the maps source with what their own pages
   show, write "figures not read: no source connected" once for each
   platform, and add the open item "read the leaders' figures when a
   source is connected" for yourself. The engine opens the dossier
   again when a source can.
8. **State the implications.** Three to five findings that change a
   decision: where to differ, where to match, where to avoid a fight.
   Done when each finding links to a recommended action.

## Decision points

- Rival spends far more: do not match channels; choose a narrower
  segment, query set or area, and say so.
- Rival has many reviews: review velocity is a growth action for the
  client (see [playbook shapes](../frameworks/playbook-shapes.md)).
- The ad library shows no ads: the rival may use other channels or
  coverage is partial in the market; say "none found", not "none".
  [judgment]
- Everyone says the same thing: the open space is proof, not claim.

## Tool settings that change the finding, read today

- Google Trends shows relative interest, not volume. Low-volume terms
  show as 0, repeat searches by one person are removed, queries with
  apostrophes and other special characters are filtered, and searches
  made by Google's own AI features are left out [S15700]. A small UAE
  brand may therefore read 0: use a broader category term, or use
  Keyword Planner ranges, and say which.
- Trends adds statistical noise that is clearest on low-interest
  queries, so a one-off spike on a small term is not evidence of
  searches [S15700]. Do not compute share of search from a term that
  shows spikes and zeros.
- Time zone: graphs over 30 days or longer use UTC; 7 days or shorter use
  your device zone [S15700]. For a daily read of a UAE launch, use the
  short range and note the zone.
- Trends is not a poll: a spike means many people searched, not that a
  brand is winning [S15700].
- Auction insights (Search, Shopping, Performance Max): impression
  share, overlap rate, outranking share; for Search also position above
  rate, top of page rate and absolute top rate [S15701]. Nothing is
  shown when your impression share is under 10% [S15701]. A rival's
  impression share in your report is a share of auctions you both enter,
  and can differ from what they see in their own report [S15701].
  Auction insights shows who competes, never what they spend.
- Ads in the Meta Ad Library and the Google Ads Transparency Center:
  open the page on the day; record the date, the country filter and the
  count, because the pages change and coverage differs by market.

## Choosing

- Client in a category with many searches (clinic, restaurant, retail):
  share of search from a broad category-plus-brand set in Trends,
  checked with Keyword Planner. Does not fit: a niche brand that reads 0.
  Near alternative: review velocity and listing counts.
- Client already runs Google Ads: Auction insights on the head campaigns
  to name the real rivals, then add the ones the client named. Does not
  fit: under 10% impression share (no rows).
- B2B or a short list of named rivals: read their sites, case studies and
  job ads; skip share of search.
- Social-led client: the five-rival Instagram route above, with account
  facts only; follower counts last.

## More traps

- Treating a rival's long-running ad as profitable: it may just be
  forgotten; label inference.
- Naming a rival from Auction insights who targets another emirate; check
  the location before adding.
- Share of search from one language only; run English and Arabic and add.
- A Trends comparison made on different dates and regions, then pasted
  into one chart.

## Quality gate

Every rival claim links to a page, ad or review you opened, dated. No
spend or revenue figures for a rival appear unless a source states
them. Nothing is copied: ideas are restated in new words.

## Failure modes

- Counting ads as success. An ad that runs long can lose money slowly.
- Comparing follower counts: they reflect age and giveaways. Use share of
  search and review velocity first.
- Positioning map with axes chosen to flatter the client. Detect: the
  client sits alone in a corner with no customer evidence.
- Treating tool estimates of rivals' traffic as fact. Mark them X-tier.

## Effort

One day with tools. Add half a day to walk through the
client's own website and booking route.
