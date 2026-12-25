# Display and remarketing on Google: lists, exclusions, placements

Use when a client wants banners, remarketing to site visitors or
app users, or a clean-up of where ads show. Google is merging Display
into Demand Gen; read "The Display change" first. YouTube and Demand
Gen builds are in
[Demand Gen and YouTube](../../playbooks/demand-gen-youtube.md);
programmatic buys are in [programmatic](../../playbooks/programmatic.md).

Decision rule: remarket only to lists big enough to serve, exclude
buyers and junk placements before launch, and cap frequency by the
purchase cycle.

Map: change from "The Display change"; lists from "Lists"; exclusions
from "Exclusions"; dynamic from "Dynamic remarketing".

## The Display change

Google's help states that Display campaigns have "a new home in Demand
Gen": a migration tool began a phased rollout in June 2026; new
Display campaigns can later only be made in Demand Gen; remaining
ones will migrate without action [S9114]. The tool ports up to 42
days of history, cutting learning to about 1 to 2 days; migrated
campaigns cannot be reverted; do not migrate mid-way through a lift
study; batches over 100 campaigns are not advised [S9114]. The
Display Network is opted in by default after migration [S9114].

Rule: build any new banner or remarketing work as Demand Gen with the
Display Network channel, and migrate live Display campaigns in the
tool, in small batches, on a quiet week. Check the live help page the
week you act; the dates move [S9114].

## Lists

Remarketing lists are supported in the migration table [S9114]. Build
lists in layers: all visitors, product or service viewers, cart or
form starters, buyers (excluded). Starting point: cart 7 days, product
viewers 14 or 30 by cycle, visitors 60 to 90 (B2B may use 90); see
[audiences](../../frameworks/audiences.md). Minimum
list sizes differ by network and change; read the Audience manager
status before launching [unverified]. Customer lists need consent and
the customer data terms; see [audiences](../../frameworks/audiences.md)
and [UAE angle](../../uae.md). Trap: a list of 80 people, which gives
a frequency of 40 a week.

## Exclusions

1. Audience exclusions: keep buyers and staff out; audience and
   keyword exclusions apply to first-party data [S9159].
2. Placement exclusions: account level overrides campaign and ad
   group; leave off `www.` so subdomains and subpages go with the
   domain; each country domain needs its own entry; limits 20,000 at a
   time and 65,000 in total [S9112].
3. Content exclusions: sensitive categories, content labels
   (DL-G to DL-MA), types (live streams, embedded YouTube), keywords
   (exact match only), themes [S9113]. They cannot catch everything
   [S9113]; do a placement report every two weeks in the first month
   and add what you find.
4. Performance Max reads only account-level exclusions [S9112]; set
   brand-safety there first.

## Dynamic remarketing

Needs a feed (retail, travel or other business type) and a tagged
site; select "Use dynamic ads feed"; automated targeting lets Google
choose, manual restricts to lists [S9158]. A feed of one business
type can only be switched to another of the same type [S9158]. For
the feed, see [Merchant Center feed](merchant-center-feed.md).

## Choosing

- Demand Gen with remarketing lists: fits retail or lead brands
  that want banners, video and Discover together.
- Search-only remarketing (RLSA style bid layers): fits a high-
  intent service with small lists; see
  [audiences](../../frameworks/audiences.md).
- Meta retargeting: fits a client whose lists live on Meta;
  [Meta retargeting ladder](../../frameworks/meta-retargeting-ladder.md).
- Display prospecting: fits only awareness with a viewability
  check; does not fit a lead goal on a small budget, where junk
  placements eat the spend.

Failure modes: lists never excluded after purchase; Arabic and
English pages sharing one list; frequency above 10 a week
([frequency and placements](../../frameworks/frequency-placements.md)).
