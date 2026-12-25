# Ad operations glossary

Use to read publisher, agency and ad-server paperwork. Each term is
one line; where a term has a fuller rule the link follows.

- **Above and below the fold**: seen without scrolling, or after. A
  position clause belongs on the IO; viewability matters more than the
  fold line.
- **Ad server**: software that stores, serves and counts ads. First
  party is the publisher's; third party is the agency's, used to
  count independently ([discrepancies](discrepancies.md)).
- **Ad stacking, pixel stuffing**: hidden-ad fraud
  ([ladder](fraud-response-ladder.md)).
- **Bonus units**: free extra delivery; capped at 10% with a
  third-party server under the IAB and 4A's model terms, not UAE
  law [S308].
- **Begin to render**: counting point when the creative has loaded and
  starts to render [S314].
- **Cache-buster**: random value in a tag so browsers ask again [S305].
- **Creative, placement, package, campaign**: the ad-server levels
  ([trafficking](../playbooks/trafficking-and-tag-qa.md)).
- **Deal ID, preferred deal, programmatic guaranteed**: a private
  agreement between buyer and seller run through the platforms. A
  guaranteed deal books units; a preferred deal gives first look at a
  price [S307].
- **eCPM, vCPM, CPCV**: [media maths](media-maths.md).
- **Flight**: start and end dates of a booking.
- **Frequency cap**: most times one user may see an ad in a period.
- **Header bidding, unified auction**: sellers collect bids from
  several buyers before the ad server call, replacing the old fixed
  chain of calls (the daisy chain or waterfall).
- **Insertion order (IO)**: the binding spend agreement
  ([order terms](insertion-order.md)).
- **Make-good**: compensation for missed delivery
  ([make-goods](make-goods.md)).
- **Macro**: placeholder a server replaces with a value, such as a
  random number or a click URL.
- **Passback tag**: tag a server calls to hand an unfilled request
  to another; each hop adds variance [S300].
- **Price floor**: lowest price a seller accepts in an auction.
- **Roadblock**: one brand owns every ad on a page or session.
- **Run of site (ROS)**: placement anywhere on a site, lower value
  than a named section.
- **Share of voice (SOV)**: part of the slot bought by one brand.
  Also the planning share of ad exposure; say which.
- **Competitive separation**: rival brands kept apart in time or
  position.
- **sellers.json, ads.txt**: files that name who may sell a
  publisher's inventory [S310][S311].
- **SIMID**: standard for interactive video ads, replacing the older
  VPAID [S312].
- **Tag**: code that calls an ad or a measure. Impression tag, click
  tracker, conversion pixel (a one-pixel image or script).
- **Traffic sheet**: the spreadsheet of placements, creatives, URLs
  and dates.
- **Under- and over-delivery**: [pacing](delivery-pacing.md).
- **VAST**: video ad serving standard [S312].
- **Viewable impression**: 50% of pixels for one second, display;
  two seconds, video [S309].

## Outdated claims we reject

Older ad-operations study material carries these. Do not teach or
repeat them; use the rule in the link.

- "Programmatic is a fifth of digital sales": a stale share. Quote a
  current, dated source or no figure.
- Cookie pools, data-management-platform audiences and cookie
  retargeting as the base of targeting. Browser and consent rules
  have changed the stack; use first-party data, consent and server-side
  tags ([measurement pack](../../measurement/SKILL.md)).
- Flash and "HTML5 only" creative notes; the standard banner set and
  rich-media "rising stars" units as a menu. Specs come from the
  publisher's current sheet and the platform specs pack.
- Daisy chain and waterfall as the way supply is sold; today it is
  header bidding and unified auctions, and the path is checked with
  `ads.txt` and `sellers.json` [S310][S311].
- A fixed discrepancy rule for everyone (10% or 20%): each is a stated
  starting point, tied to a counting method; write the tolerance on
  the order ([discrepancies](discrepancies.md)).
- US regulators, US self-regulatory programmes and US designated
  market areas. UAE rules and platform policy apply
  ([UAE notes](../uae.md)).
- Social as one line among display formats: paid social has its own
  measurement and policy rules in the Meta and TikTok files.
- Buying "viewable" at a 50% rate without knowing the vendor's
  definition: ask for it in writing.
- An entry-level exam syllabus as a credential or as proof of
  attribution or incrementality skill. It is neither.

## Traps when reading paperwork

- **Same word, two meanings.** "Impression" is counted at the server
  call, at begin to render or when viewable; the paper must say which
  [S314][S309].
- **Share of voice** means a share of the slot or a share of exposure;
  ask which before comparing two quotes.
- **Bonus units** are not free if they displace paid units or run
  after the flight; write them on the order.
- **CPM, eCPM, vCPM.** Compare quotes on one basis only
  ([media maths](media-maths.md)).
- **Frequency cap scope.** Per user per campaign or per placement
  changes real exposure; the cap is written with its scope.
- **Guaranteed against preferred deals.** A preferred deal books
  nothing; delivery is not owed [S307].

## Choosing a term to use

- With a publisher, quote the publisher's own term and ask for its
  definition in writing; with a client, use plain words (shown, seen,
  clicked) and keep the jargon in the traffic sheet.
