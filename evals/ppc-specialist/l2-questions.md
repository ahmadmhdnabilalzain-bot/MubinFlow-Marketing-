# Questions L2 part 1: ppc-specialist unit L2

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-14. Expert items are marked (expert).
Selection items are marked (selection).

### Q1
What are the character limits of a responsive search ad's headline,
description and path fields, and how many of each may you enter?

Expected: Headline 30 characters (3 to 15 headlines), description 90 (2 to 4),
  each path field 15. A double-width character counts as two.

File: library/l2/rsa-assets-and-ad-strength.md Counts

### Q2
Does Ad Strength decide whether an RSA serves or feed Ad Rank?

Expected: No. It is feedback on asset variety and keyword match during creation;
  it is not used for Ad Rank, Quality Score or auction wins.

File: library/l2/rsa-assets-and-ad-strength.md Ad strength

### Q3
Which RSA pin positions are guaranteed to show the pinned asset?

Expected: Headline 1 and description 1 always show. Headline 2 always
  shows on Search but may not on Display. Headline 3 and description 2 are
  not guaranteed.

File: library/l2/rsa-assets-and-ad-strength.md Pinning

### Q4
What are the sitelink text limit, the minimum for sitelinks to show, and
Google's advised number?

Expected: 25 characters (12 double-width); at least 2 on desktop and 2 on mobile
  to show; 4 at least advised, 6 with descriptions for big groups.

File: library/l2/google-assets-reference.md Limits

### Q5
Why are image assets for Search disapproved most often?

Expected: Digitally added text, logos or overlays; they are disapproved at once.
  Also the account must be 60 days old with active Search spend.

File: library/l2/google-assets-reference.md Per type

### Q6 (expert)
An account has campaign-level headlines set but strength is still Poor. What
is the likely cause and the fix?

Expected: Campaign-level headlines and descriptions are not counted in ad
  strength. Add the assets to the RSA itself, keep keywords whole inside one
  headline, and reach 6 sitelinks.

File: library/l2/rsa-assets-and-ad-strength.md Ad strength

### Q7
Which VAT rule applies to the price attribute for a UAE shop in Merchant
Center?

Expected: For all countries other than the US and Canada, VAT is included in the
  price. A UAE feed sends the AED price with VAT in, matching the page and
  checkout.

File: library/l2/merchant-center-feed.md Required data

### Q8 (expert)
What can a supplemental source do and not do?

Expected: It updates or adds attributes to existing products. It cannot add or
  remove products or stand alone, and the product ID, feed label and language
  must match the primary.

File: library/l2/merchant-center-feed.md Sources

### Q9 (expert)
A rule in Merchant Center uses a Clear operation on a product. What happens to
the rules after it?

Expected: Rules cascade in order; once a Clear runs for a product no other rule
  acts on it.

File: library/l2/merchant-center-feed.md Attribute rules

### Q10
What add-on turns on attribute rules in Merchant Center?

Expected: Advanced data source management, added under Settings, Add-ons.

File: library/l2/merchant-center-feed.md Attribute rules

### Q11
How long after a click can an offline conversion be uploaded by click ID, and
by user data?

Expected: Up to 90 days with a click ID; up to 63 days with personal data for
  enhanced conversions.

File: library/l2/offline-conversion-import.md Windows and limits

### Q12 (expert)
An import fails with 'conversion cannot happen before the click'. What are two
fixes?

Expected: Add one to two days to the conversion time, or set the time zone
  correctly. The UAE offset is +04:00.

File: library/l2/offline-conversion-import.md Errors

### Q13 (expert)
What is the dedup key for offline conversions, and what follows for two sales
on one click?

Expected: Click ID plus conversion name plus conversion time. Two different
  conversions on one click need different timestamps.

File: library/l2/offline-conversion-import.md The file

### Q14
Where do recorded-call quality scores apply, and what is the fallback for a
UAE number?

Expected: Call recording quality scoring was limited to calls in the US or
  Canada. For a UAE number the system uses call duration, so set a meaningful
  minimum.

File: library/l2/local-call-lead-assets.md Call assets

### Q15
How long does Google store lead form leads, and how far back can a CSV go?

Expected: Google stores leads for 60 days; a CSV download covers only the last
  30 days.

File: library/l2/local-call-lead-assets.md Lead form assets

### Q16 (expert)
Why can a UAE clinic not use a lead form asset?

Expected: Healthcare and medicines ads are not allowed on lead forms, as with
  alcohol and gambling. Use a landing page, call or approved route.

File: library/l2/local-call-lead-assets.md Lead form assets

### Q17 (expert)
What is happening to Google Display campaigns, and what does the migration
tool carry over?

Expected: Display is moving into Demand Gen. The tool ports up to 42 days of
  history, cuts learning to about 1 to 2 days, and cannot be reverted.

File: library/l2/display-and-remarketing.md The Display change

### Q18
What may a supplemental feed source do, and what may it not?

Expected: Update or add attributes on existing products; it cannot add or
  remove products or stand alone, and the product ID must match.

File: library/l2/merchant-center-feed.md Sources

### Q19
How is VAT shown in a UAE product feed's price?

Expected: Included; send AED with VAT in, or the feed is disapproved for a
  mismatch.

File: library/l2/merchant-center-feed.md Required data
