# Programmatic buying: deal types, supply paths, fees, bids

Verified: 2026-12-14. Read when a brief asks for display, video or
connected-TV reach through a demand-side platform (DSP), when an
agency proposes a deal, or when programmatic cost looks odd. The
builds sit in the ppc-specialist pack (`programmatic`); media rates
for the Emirates sit in the uae-media-buying pack (named only). DV360
access is a client or agency seat: a paid seat needs the owner.

## The deal types (DV360 wording)

- Open auction: any publisher on the exchanges; widest, noisiest.
- Private auction: auction-based, non-guaranteed, invited buyers,
  a floor price [S9014][S9016].
- Preferred deal: fixed price, non-guaranteed; you may buy or not
  [S9016]. A saved inventory source cannot change between the two
  non-guaranteed kinds [S9014].
- Programmatic guaranteed: a direct buy with a publisher; no tag
  swapping, consolidated reporting and invoicing; the publisher
  controls pacing [S9015].
Fees depend on inventory type: the higher exchange rate applies to
open auctions, preferred deals and private auctions; the lower rate to
YouTube and programmatic guaranteed [S9016].

## Rules

1. Supply path: ask for the sellers file lines (`sellers.json`,
   `ads.txt` entries) of each publisher or the DSP's list of exchanges
   and count the hops between you and the publisher; fewer hops leave
   more of the budget on the page [judgment]. Pay for transparency
   with a short list, not with a long open auction.
2. Start with one private deal or open auction with an include list
   of named UAE sites, not "all inventory"; read the site report after
   a week and block what the list shows is waste.
3. Bid strategy: "maximize KPI while prioritising spending the full
   budget" works best in most cases; the flight must last two weeks to
   spend all the budget [S9014]. A target KPI set too aggressively
   underspends [S9014].
4. Deals and automated bids: the strategy will not bid above its own
   calculated price, so a preferred deal at AED 15 with a calculated
   bid of AED 11 gets no bids unless "prioritise deals over open
   auction" is on, which then bids up to the deal price [S9014].
   Rule: turn it on only when the deal is a planned reach buy.
5. Viewability bidding together with a viewability target can limit
   spend badly [S9014]; use one, not both.
6. Frequency: cap per person per day and week (start at 3 a day, 10 a
   week for reach work) [judgment]; read the unique reach, not
   impressions.
7. Fees: ask for the full fee stack in writing: DSP fee, data fee,
   verification fee, agency margin. Compare net media to gross.
Depart: a client under AED 30,000 a month rarely meets minimum
deals; use Google Display or Demand Gen with exclusion lists
[judgment]. Trap: measuring programmatic by click-through rate; use
reach, viewable share and a lift test where the spend justifies it
([lift test][lift]).
Needs the owner: a DSP seat, a deal ID agreement, a verification
vendor contract.

## Choosing

- National brand, reach on named UAE news and lifestyle sites. Fits: Private
  auction or preferred deal. Does not fit: Open auction. Near alternative:
  Programmatic guaranteed: use when a fixed share of voice is needed.
- Retargeting a shop's visitors. Fits: Open auction with frequency cap. Does
  not fit: A preferred deal. Near alternative: Google Display retargeting:
  cheaper to run under AED 30,000 a month.
- Sponsor of a launch week, fixed placement. Fits: Programmatic guaranteed.
  Does not fit: Auction buying. Near alternative: Direct insertion order: same,
  with tags and invoices to manage.
- Small shop, AED 3,000 a month. Fits: No programmatic. Does not fit: DSP. Near
  alternative: Meta and Search; programmatic floors are not met.

State why the nearest option is wrong for the brief.

[lift]: ../../frameworks/when-to-call-a-lift-test.md
