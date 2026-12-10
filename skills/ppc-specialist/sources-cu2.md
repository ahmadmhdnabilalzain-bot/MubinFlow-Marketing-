# Sources and router lines added by unit CU2

Verified: 2026-12-10. Ids S300 to S315 are reserved for this unit.
The lead merges these entries into `sources.md`, renumbering if
another unit used the same ids. Existing S92 (UAE VAT reverse charge)
and S306 onward cited in new files resolve once merged.

## S300
- title: Investigate report discrepancies
- publisher: Google Ad Manager Help
- url: https://support.google.com/admanager/answer/6160380
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: same range and time zone; up to 20% third-party; under 2% with its
  own tag type; investigate while live

## S301
- title: Reporting Discrepancies
- publisher: Display & Video 360 Help
- url: https://support.google.com/displayvideo/answer/2721749
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: counting points; 48-72 hour screen movement; compare generated
  reports; over 1,000 impressions

## S302
- title: Click and impression counting discrepancies
- publisher: Campaign Manager 360 Help
- url: https://support.google.com/dcm/answer/2835377
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: up to 20% normal; causes; under 1,000 impressions not investigated;
  evidence pack

## S303
- title: Counting impressions and clicks
- publisher: Google Ad Manager Help
- url: https://support.google.com/admanager/answer/2521337
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: clicks without impressions points to tracker set-up fault

## S304
- title: Begin-to-render impression counting for display ads
- publisher: Google Ad Manager Help
- url: https://support.google.com/admanager/answer/16896667
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: display counting moves to begin to render on 17 February 2027

## S305
- title: Browser and proxy server caching
- publisher: Campaign Manager 360 Help
- url: https://support.google.com/campaignmanager/answer/2837435
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: cache-buster purpose and macro; cached ads not logged

## S306
- title: Filtering invalid traffic to ensure quality
- publisher: Display & Video 360 Help
- url: https://support.google.com/displayvideo/answer/6076504
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: GIVT and SIVT classes; pre-bid and post-serve filtering; credit

## S307
- title: Troubleshoot Ad Manager line item delivery
- publisher: Google Ad Manager Help
- url: https://support.google.com/admanager/answer/7066157
- published: n.d.
- retrieved: 2026-12-10
- tier: P
- supports: non-delivery causes: caps, priority, exclusions; deal types

## S308
- title: 4As/IAB Standard Terms and Conditions v3.0 (media buys one year or
  less)
- publisher: IAB and 4A's
- url: https://www.iab.com/wp-content/uploads/2015/06/IAB_4As-tsandcs-FINAL.pdf
- published: 2010-02
- retrieved: 2026-12-10
- tier: P
- supports: IO fields, make-goods, 10% bonus cap, 14 and 7 day cancellation,
  invoice timing

## S309
- title: MRC Viewable Ad Impression Measurement Guidelines v1.0
- publisher: Media Rating Council with IAB
- url: https://www.iab.com
- url-path: /wp-content/uploads/2015/06/
- url-file: MRC-Viewable-Ad-Impression-Measurement-Guideline.pdf
- published: 2014-06-30
- retrieved: 2026-12-10
- tier: P
- supports: 50% of pixels for 1 second display, 2 seconds video; 30% for 242,500
  pixels or more

## S310
- title: Authorized Digital Sellers with ads.txt and app-ads.txt
- publisher: IAB Tech Lab
- url: https://iabtechlab.com/ads-txt/
- published: 2026-09-14
- retrieved: 2026-12-10
- tier: P
- supports: ads.txt 1.1 owner and manager domains; app-ads.txt

## S311
- title: sellers.json
- publisher: IAB Tech Lab
- url: https://iabtechlab.com/standards/sellers-json/
- published: 2026-10-07
- retrieved: 2026-12-10
- tier: P
- supports: buyers can identify direct sellers and intermediaries

## S312
- title: Digital Video Ad Serving Template (VAST)
- publisher: IAB Tech Lab
- url: https://iabtechlab.com/standards/vast/
- published: 2024-07-18
- retrieved: 2026-12-10
- tier: P
- supports: VAST versions; SIMID replaces VPAID; CTV addendum

## S313
- title: OM (Open Measurement) SDK
- publisher: IAB Tech Lab
- url: https://iabtechlab.com/standards/open-measurement-sdk/
- published: 2026-11-10
- retrieved: 2026-12-10
- tier: P
- supports: impression and verification signals; CTV and device attestation

## S314
- title: The Anatomy of a Video Impression
- publisher: IAB
- url: https://www.iab.com
- url-path: /wp-content/uploads/2024/12/
- url-file: IAB_Anatomy_of_a_Video_Impression_December_2024.pdf
- published: 2024-12
- retrieved: 2026-12-10
- tier: P
- supports: ad must load and begin to render to count

## S315
- title: MRC Issues Final Invalid Traffic Detection and Filtration Guidelines
  Addendum
- publisher: IAB (announcing MRC guidelines)
- url: https://www.iab.com/news/invalidtraffic/
- published: 2015-10-29
- retrieved: 2026-12-10
- tier: P
- supports: IVT guidelines apply to accredited measurers; GIVT and SIVT

Note: S309 and S314 give the address as `url`, `url-path` and
`url-file`; join them into one `- url:` line when merging into `sources.md`.

## Router lines for SKILL.md (lead adds)

Playbooks:

```
- [Direct publisher buys](playbooks/direct-publisher-buys.md): read to
  buy sponsorships, takeovers or newsletters straight from a publisher
- [Trafficking and tag QA](playbooks/trafficking-and-tag-qa.md): read
  to load creative, test tags and go live with a publisher
- [Post-campaign review](playbooks/post-campaign-review.md): read to
  close a flight and write the final pack
```

Frameworks:

```
- [Order terms and IOs](frameworks/insertion-order.md): read to validate
  an IO and its terms
- [Discrepancies](frameworks/discrepancies.md): read when two counters
  disagree
- [Make-goods](frameworks/make-goods.md): read for shortfalls, credits
  and end-of-buy reconciliation
- [Delivery pacing](frameworks/delivery-pacing.md): read when a booked
  buy under- or over-delivers
- [Media maths](frameworks/media-maths.md): read to check rates,
  invoices and forecasts
- [Fraud ladder](frameworks/fraud-response-ladder.md): read for
  suspect display or video delivery
- [Ad-ops glossary](frameworks/ad-ops-glossary.md): read to decode
  publisher paperwork and reject outdated claims
```

Checklists:

```
- [IO and traffic sheet](checklists/io-and-traffic-sheet.md): read
  before signing and before the first live unit
```

Also: `sources-cu2.md` holds the new sources (S300 to S315).
Billing and programmatic are edited in place; no new router lines.
