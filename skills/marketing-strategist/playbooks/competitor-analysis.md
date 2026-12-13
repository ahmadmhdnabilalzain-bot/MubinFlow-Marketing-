# Playbook: competitor analysis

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

   **For a client whose work is social media** the set is the top five
   UAE rivals in the same line of business, each with a verified
   Instagram account, chosen by evidence:
   1. Write the product kind in one line from the client's own site
      (what is sold, to whom). Same line means the same product kind,
      not merely the same audience: for a baby furniture shop the set is
      beds and furniture sellers, not toy shops.
   2. Collect candidates from evidence, not memory: the first page of
      five head queries in English and Arabic, marketplace and map
      listings for the product kind, each ad library, and the client's
      own named rivals. Keep only businesses that sell in the UAE (AED
      prices, a UAE phone or address, delivery in the UAE).
   3. Rank by evidence and write the numbers: first-page presence,
      review count and rating, brand-term search interest, the count of
      active ads, and the count of listings. The top five by that
      ranking are the set; a rival included on a hunch is dropped.
   4. Verify the Instagram account: the handle is linked from the
      rival's own site or listing, the name and contact details match,
      the account is the brand's (not a fan, reseller or personal
      page), based in the UAE, and has posted in the last 30 days.
      Record the address and the date read. A rival with no account that
      passes is replaced by the next on the ranking, and the dossier
      says so.
   5. If fewer than five qualify, say how many and why; never pad with
      the same audience in another product kind.
   Done when five rivals each show the ranking numbers and a verified
   account address, or the shortfall is stated.
2. **Map the offer.** For each rival record what is sold, price or price
   signal, guarantee, booking route, hours and speed to respond. Never
   phone or message a rival under a false role (customer, caterer,
   jobseeker); see [pretext](competitor-watch.md). Done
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

One day with tools. Add half a day for mystery shopping of the
client's own sites.
