# Framework: structured data

Verified: 2026-12-06.

Use when: choosing markup for a page type. Not for: expecting markup to
raise rankings; it enables rich results and helps machines read the
page, and Google lists no special markup for its AI features. [S30]

## Rules

1. Mark up only what is visible on the page; markup for content users
   cannot see, or fake reviews, breaks the guidelines. [S59]
2. JSON-LD is the format to use and to ask developers for. [S59]
3. Validate with the Rich Results Test and URL Inspection; valid markup
   does not guarantee a rich result. [S59]
4. Keep a record of what each template emits; drift after a theme
   update is the usual failure. [judgment]

## Which types earn what (as of the verified date)

- Product and merchant listing: required name, image and offers;
  the offer must be an Offer because the merchant is the seller; add
  price, availability, brand, ratings and shipping or returns details
  where true. Earns product rich results and merchant listing
  eligibility. [S37][S61][S62]
- LocalBusiness: address and name are required; add opening hours,
  geo, telephone and a link to the Business Profile website URL. Helps
  consistency with the profile, with no guarantee of display. [S63]
- Organization on the home page: name, logo, `sameAs` links to the
  official profiles; helps entity understanding. [S64]
- BreadcrumbList: position and name for each crumb; shows the trail in
  results. [S65]
- Article and BlogPosting: author, dates, headline; supports author
  attribution ([trust](clusters-eeat.md)). [S66]
- VideoObject: name, thumbnailUrl, uploadDate for video features.
  [S58]
- Review snippets and ratings: only on pages where the review is
  genuinely about the item and the reviewer is real; self-serving
  ratings on your own business are not suitable. [judgment]

## What no longer earns anything

- FAQ rich results stopped appearing from 7 May 2026 and the guidance
  was removed in June 2026; do not sell FAQ schema as a visibility
  tactic. Keep an on-page FAQ for users if it answers real questions.
  [S36]
- HowTo rich results no longer appear and their guidance was removed.
  [S36]
- Special announcement, course info, vehicle listing and several other
  features were removed in September 2025. [S36]
- Check the changelog and the supported-features gallery before promising
  any rich result; the list changes. [S36][S60]

## Procedure for a template

1. Pick the schema type that matches the page's main entity.
2. Map each property to a field the CMS already holds; never type
   values by hand per page on a large site.
3. Output a sample for five URLs, including an Arabic page; confirm
   Arabic strings are not escaped incorrectly and that URL properties
   point to the same-language page.
4. Test, deploy, monitor the Search Console enhancement reports for
   errors within a week.

## Failure modes

- Markup contradicts the page (price differs from displayed price). Detect:
  a mismatch in a sampled crawl comparison.
- Review markup copied from a third-party widget with no visible
  reviews. Fix: remove it.
- Duplicate or conflicting types from plugin stacking on WordPress. Detect:
  two Product blocks in one page.

## Worked mini-example

Rimal Roastery's product template emits Product with name, images,
brand and an Offer holding price in AED, availability from stock and
shipping details; it omits the star rating until genuine reviews are
shown on the page. The category template emits BreadcrumbList only.
