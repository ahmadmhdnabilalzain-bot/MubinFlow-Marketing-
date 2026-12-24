# Google Ads account and campaign settings, setting by setting

Use when you build, audit or inherit a Google Ads campaign and need
to know what each setting does, its safe starting value and when to
depart. Structure and bids live in [structure](../../frameworks/structure.md)
and [bidding](../../frameworks/bidding.md); this file is the settings
reference. Not for Meta: see
[Meta settings](../../frameworks/meta-settings-that-conflict.md).

Decision rule: set every setting on purpose, in the order below;
a default left untouched is a decision somebody else made for the
account.

Settings read against Google Ads Help on 14 Dec 2026 [S18805][S18807]
[S18808]; the rest of this file keeps its earlier reading [S9100].

Map: campaign settings from "Campaign settings"; account settings
from "Account settings"; checks from "Audit order".

## Campaign settings

Google's own list is: name, objective, type, status, networks,
devices, locations and languages, bidding and budget, assets, and
the optional extras of schedule, advanced location options,
attribution, ad rotation and conversion tracking [S9100].

1. Name: a scheme that sorts (market, language, type, goal). The name
   is never shown to customers [S9100]. Starting point:
   `AE-EN-Search-Brand-Leads`. Depart: never; a new scheme later
   breaks every saved filter.
2. Networks: choose per campaign type [S9100]. Starting point for
   Search: Search Network on; Search Partners off until a test shows
   its cost per lead beside Google search (a new Search campaign has
   them on, so off is a choice to record) [S18805]. A thin-volume
   account keeps them off ([audit](../../playbooks/audit.md)). Display: "Include
   Google Display Network" sits in the same Networks setting; since October 2026
   the Display share is set with a High or Low priority tier and an optional
   daily cap, and from February 2027 every Search campaign with it moves to that
   model; the dated figures and the way to keep today's behaviour are in
   [tools](../../tools.md) [S18807]. Starting point: off. Trap: account-level
   placement exclusions also apply to Search Partners sites since March 2024
   [S9112], so the partner network is not unmanaged.
3. Devices: desktops, tablets, mobile; ads can be customised per
   device [S9100]. Starting point: all, then read the device split at
   30 conversions. Depart: a click-to-call service pauses desktop
   only on evidence. Trap: Performance Max adds TV screens.
4. Locations: choose emirates or radius places, never "United Arab
   Emirates" by reflex [S9101]. Starting point: the emirates the
   business serves. Depart: a Dubai-only clinic targets Dubai and
   excludes the rest, accepting the lower volume. Bulk edit through
   the Settings tab: select campaigns, Edit, Change locations,
   Preview, Apply [S9101].
5. Advanced location option: presence or interest lets people who
   show interest in a place see the ad; presence alone does not
   [S9100]. Starting point: presence only for a service that needs
   the customer in the emirate. Depart: tourism or relocation
   offers, where interest is the market. Trap: the default admits
   travellers who search for Dubai from abroad.
6. Languages: the language a customer's browser or search uses;
   Google advises the language you serve customers in [S9101]. Search has no
   language setting from late September 2026: the language of the ads
   decides ([Search](../../playbooks/google-search.md)) [S120]. Write
   ads only in the client's chosen language or languages (5bf); where two,
   write them apart, in separate campaigns when budgets allow ([UAE
   angle](../../uae.md)). Trap: multilingual users may see an ad in a language
   other than the one they typed when Google is confident they understand it
   [S9101].
7. Ad schedule: days and hours; an over-tight schedule starves
   impressions [S9100]. Starting point: all hours, then cut after 30
   days of data. Depart: call-led services with no one answering at
   night schedule to staffed hours. See
   [pacing](../../frameworks/delivery-pacing.md).
8. Bidding and budget: see [bidding](../../frameworks/bidding.md) and
   [scaling rules](../../frameworks/google-scaling-rules.md).
   New campaigns, or ones with a large change, go through a learning
   phase; avoid big changes to targeting, creative or bid strategy in
   it [S9100].
9. Ad rotation: how often ads in a group serve against each other
   [S9100]. Starting point: optimise, which Smart Bidding applies
   whatever is set [S18808]. For a copy test use an
   experiment, not this setting ([tools](../../tools.md)); Google does
   not advise "Do not optimize" for most advertisers [S18808].
10. Attribution model and conversion tracking: tracking must exist
    first, with real values if you bid on value [S9100]. See
    [attribution](../../frameworks/attribution.md).

## Account settings that cause damage

- Auto-tagging: needed for offline import and for most reports
  [S9120]. On, always.
- Account-level placement exclusions override campaign and ad group
  ones; limits are 20,000 at a time and 65,000 in total [S9112].
- Final URL suffix and tracking template: set at account level so
  every ad carries the same UTM scheme; check with the
  [tracking check](../../playbooks/tracking-check.md).
- Conversion goals: mark each action primary (biddable) or secondary
  (observation only) deliberately; a wrong mark stops Smart Bidding
  optimising to the real goal [S9120].
- Customer data terms accepted before any enhanced conversion work
  [S9122].

## Audit order

1. Conversions and goals. 2. Location option. 3. Ad and page
language.
4. Networks. 5. Schedule and devices against the call or lead hours.
6. Exclusions. 7. Rotation and URL settings. Record what you
changed and the date, as a later reader needs the history.

## Choosing

- Campaign-level settings for one business with one service area:
  fits a single-location clinic, salon or gym.
- A campaign per emirate: fits a multi-emirate service with a
  separate budget or phone line each; does not fit a thin budget,
  which splits into campaigns too small to leave learning.
- Account-level exclusions: fit brand safety for everything,
  Performance Max included [S9112]; do not fit a site you want in one
  campaign only, so use the campaign list.
- Bulk edit in the interface: fits up to a few dozen campaigns;
  past that use [Google Ads Editor](google-editor-and-planners.md).

Trap: changing location and bid strategy in one week, then not
knowing which caused the swing. One change per week.
