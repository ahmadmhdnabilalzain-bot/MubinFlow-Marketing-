# Framework: structured data

Verified: 2026-12-14.

Use when: choosing markup for a page type. Not for: expecting markup to
raise rankings; it enables rich results and helps machines read the
page, and Google lists no special markup for its AI features. [S12203]

## Rules

1. Mark up only what is visible on the page; markup for content users
   cannot see, or fake reviews, breaks the guidelines. [S14025]
2. JSON-LD is the format to use and to ask developers for; Google says
   all three formats are equally fine, JSON-LD is easiest to maintain
   [S14025].
3. Validate with the Rich Results Test and URL Inspection; valid markup
   does not guarantee a rich result. [S14025]
4. Keep a record of what each template emits; drift after a theme
   update is the usual failure. [judgment]

## Which types earn what (as of the verified date)

- Product and merchant listing: required name and image, plus offers
  for merchant listings (images crawlable, at least 50,000 pixels
  by width times height, several ratios);
  the offer must be an Offer because the merchant is the seller; add
  price, availability, brand, ratings and shipping or returns details
  where true. Earns product rich results and merchant listing
  eligibility. [S17033][S14071][S17034]
- LocalBusiness: address and name are required; add opening hours,
  geo, telephone and a link to the Business Profile website URL. Helps
  consistency with the profile, with no guarantee of display. [S17035]
- Organization on the home page: name, logo, `sameAs` links to the
  official profiles; helps entity understanding. [S14024]
- BreadcrumbList: at least two ListItems, each with position and name;
  show a typical user path, not the URL structure; the old
  data-vocabulary.org markup no longer qualifies. [S17036]
- Article and BlogPosting: no required properties; add the
  recommended ones that apply (author, dates, headline); supports author
  attribution ([trust](clusters-eeat.md)). [S17037]
- VideoObject: name, thumbnailUrl, uploadDate for video features.
  [S17024]
- Review snippets and ratings: only on pages where the review is
  genuinely about the item and the reviewer is real; self-serving
  ratings on your own business are not suitable. [judgment]

## What no longer earns anything

- FAQ rich results (Google's changelog, read 2026-12-13): since
  September 2023 shown only for well-known, authoritative government
  and health sites; deprecation notice 8 May 2026, with the feature
  gone from results from 7 May 2026; documentation removed 15 June
  2026 [S4001]. No site of any kind gets the result now.
- What to tell a client who asks for FAQ markup: it will not produce
  a rich result in Google on any site; do not pay for it as a
  visibility tactic. Keep a visible on-page FAQ for readers if it
  answers real questions. Whether other engines read the markup is
  [unverified]; markup already live is not a Google risk [judgment].
- HowTo rich results were dropped in September 2023 on desktop and
  mobile and the guidance removed [S4001].
- Course info, estimated salary, learning video, special announcement
  and vehicle listing: documentation removed 9 September 2025 because
  they no longer show in results [S4001].
- Check the changelog and the supported-features gallery before promising
  any rich result; the list changes. [S4001][S12208]

## What Google supports today

The supported-features gallery read on 2026-12-14 groups types by
site kind: Ecommerce (Product, merchant listing), Organizations
(Organization, Local business), News and Generic (Article,
Breadcrumb, Carousel), Entertainment (Event, Movie), Jobs (Job
posting, Employer aggregate rating), Education (Course list, Dataset,
Discussion forum, Q&A, Math solver) and more [S12208]. Pick only
types whose real page you have. There is no AI-specific type [S12203].

## Choosing the markup

- Brief: online shop. Product with Offer in AED, plus the Merchant
  Center feed; Organization on the home page. Why not Review markup
  without shown reviews: it breaks the guidelines [S14025].
- Brief: clinic or service firm with one or more branches.
  LocalBusiness (or the exact subtype) per location page,
  Organization once. Why not FAQ markup: no rich result now.
- Brief: publisher or blog. Article with author and dates,
  Breadcrumb. Do not mark up thin posts to look credible.
- Brief: job board. Job posting; the page must carry the real
  listing and expiry.
- Brief: "add schema everywhere". Decline; markup for invisible
  content is the policy breach, and unused types waste maintenance.
- Brief: WordPress with two SEO plugins. Pick one plugin to emit;
  disable the other's schema, or Product blocks duplicate.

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
