# Framework: link quality and the spam policies

Verified: 2026-12-13.

Map: for a paid listing or sponsored post, read from "Paid listings and
sponsored posts"; for the policy list, read from the top.

Use when: judging a link, an outreach tactic, a vendor offer, or a
backlink profile. This is also the filter for every tactic in the
[link playbook](../playbooks/link-building.md).

## What Google's policies name

Spam policies apply to all web search results; violations can lower
rankings or remove a site, and manual actions are possible. [S26]
Never recommend a tactic on this list. Link-related and adjacent items:

- Link spam: buying or selling links for ranking (money, goods,
  services or free products in exchange for a link); excessive link
  exchanges; automated link creation; links required in terms of
  service; advertorials and guest posts or press releases with
  optimised anchor text; low-quality directory or bookmark links;
  keyword-rich widget or footer links spread across sites; optimised
  forum signature links. [S26]
- Paid or sponsored links are acceptable when qualified with
  `rel="sponsored"` or `rel="nofollow"`. [S26][S27]
- Scaled content abuse, doorway abuse, expired domain abuse, site
  reputation abuse, cloaking, hidden text, keyword stuffing and
  scraping are separate policies. [S26]
- The policies also cover attempts to manipulate generative AI
  responses. [S26] Expired domain abuse, scaled content abuse and site
  reputation abuse were added in March 2024. [S98]

## Qualifying links you place

- `sponsored` for ads and paid placements; `ugc` for user-generated
  links; `nofollow` otherwise; values can be combined. [S27]
- Mark every link that came from a free product, a sponsored post or an
  affiliate arrangement.

## Paid listings and sponsored posts: what each side risks

Use when a directory, blogger or publisher offers a paid listing or
post with a link, or when the client sells such placements itself.

- The attribute: `rel="sponsored"` for advertisements and paid
  placements; `nofollow` is still acceptable; `ugc` for user content
  [S27]. Tagged links are generally not followed, though the linked
  page can still be found other ways [S27].
- The buyer: buying a link for ranking is link spam, whether paid in
  money, goods or free products [S26]. A paid link that passes ranking
  signals is the violation; a tagged one bought for visitors is not.
  Judge the listing on referrals and brand value, not rank.
- The seller (a directory, blog or news site that sells listings or
  posts): Google asks sites that take part in affiliate programmes to
  qualify those links, and when it finds sites failing to do so, it may
  issue manual actions, and algorithmic actions may follow [S4102].
  The same post warns about low-quality sponsored and guest posts made
  mainly to gain links [S4102]. So the seller risks its own search
  visibility, not the buyer's alone. A client that sells listings must
  tag every paid link `sponsored` by default, in the template, not by
  hand.
- A deal sheet for a client who buys: the listing carries `sponsored`;
  anchor text is the brand name; the page is useful to readers; the
  price is for the audience, not the link. If the seller will not tag,
  decline.
- A deal sheet for a client who sells: a labelled "sponsored" page,
  the attribute set in the template, no promise of ranking in the
  contract, a record of what was tagged.
- Nothing here guarantees an outcome: Google decides actions case by
  case.

## Judging a link you want

Score each prospect on five questions [judgment]:

1. Relevance: would a customer of the client plausibly read this site?
2. Audience: does the site have real readers (traffic, social
   following, newsletter) that you can verify?
3. Editorial: would the link exist if the client had not asked or paid?
4. Neighbourhood: does the site publish many sponsored posts, casino,
   pharma or off-topic content, or sell links openly?
5. Brand value: would the client be content for a customer to see the
   link?
Take the link only when 4 of 5 pass. Authority scores from tools are
vendor estimates and never override these questions.

## Anchor text

Anchors should be natural: brand name, URL, descriptive phrase. A profile
where most anchors are the exact commercial keyword is a spam signal in
practice [judgment]. Do not request an exact-match anchor in outreach.

## What never to buy

- Links, guest posts or "packages" with a stated price per link, private
  blog networks, expired domains used to pass links, link exchanges at
  scale, comment and profile links by script, "DA 50+ links for AED X".
- Reviews, ratings or fake citations; see
  [local](../playbooks/local-seo.md) for the review policy.
- Many near-identical pages across cities or dialects. [S26]

## Detecting a bad profile

1. Export referring domains (a link tool and the Search Console links
   report, which is a sample only).
2. Flag domains with the patterns above and check each by hand.
3. Look for sudden spikes in referring domains with the same anchor.
4. Check Search Console for a manual action message.

## Disavow

The disavow tool is advanced and can harm performance if misused; most
sites do not need it. Use it only when you hold, or are likely to get,
a manual action for unnatural links and removal attempts failed. [S104]
Google's ranking systems are built to ignore
most spammy links without any action from you. [judgment]

## Link equity and nofollow

Google's link analysis and PageRank remain active ranking systems.
[S31] Do not buy link-rich pages; earn links through assets people cite.

## Failure modes

- Agency "outreach" that is paid placement under another name. Detect:
  the vendor quotes a price per link or promises a number of links.
- Inheriting a bought profile from a previous agency. Detect: a spike
  of links from irrelevant sites in the same month.
- Ignoring unlinked brand mentions, which are cheap to convert.

## Worked mini-example

Tharwa Advisory is offered "30 guest posts on finance blogs, AED 12,000".
Review: the vendor promises exact-match anchors and a fixed number of
posts, which is link spam. Decline; instead propose a data-led article
on UAE small-business corporate tax readiness, offered to two trade
publications and the free-zone newsletter, with a named partner as
author. Report links won, not links purchased.
