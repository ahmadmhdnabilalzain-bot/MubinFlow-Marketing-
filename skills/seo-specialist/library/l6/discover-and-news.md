# Google Discover

Use when a publisher, brand blog or retailer asks for Discover traffic,
when Discover clicks jump or collapse, or when a content calendar is
planned around it.

Verified: 2026-12-14.

Decision rule: treat Discover as supplemental, unpredictable traffic;
make each article eligible and well presented, and never plan revenue
on it.

Map: eligibility from "Eligibility"; images from "Images"; content from
"Content"; measure from "Measure"; choice from "Choosing".

## Eligibility

- Content is eligible if it is indexed and meets Discover's content
  policies; no special tags or structured data are needed, and
  eligibility is not a guarantee of appearing. [S9506]
- Violations can bring Discover manual actions, shown in Search Console
  under Security and manual actions. [S9506]
- Discover may filter job applications, petitions, forms, code
  repositories and satire without context. [S9506]

## Images

Google's specifications for a large image [S9506]:

- At least 1200 px wide, more than 300,000 pixels in total, 16:9 ratio
  (1280 by 720 is 921,600 pixels and passes).
- Enabled by the `max-image-preview:large` robots setting, or AMP.
- Name the image in `og:image` or schema markup; avoid a logo or a
  text-heavy picture. [S9506][S9504]
- If you crop by hand to 16:9, keep the key detail in frame.

Run: Rich Results Test and a view of the page source for the robots
meta and the `og:image`; see [Open Graph](open-graph-and-sharing.md).

## Content

- Titles that capture the essence of the page; no clickbait, no
  sensationalism, no withholding of the key fact. [S9506]
- Timely, story-led or unique insight; older content can appear if it is
  helpful. [S9506]
- Good page experience (see `../../frameworks/core-web-vitals.md`).
- UAE angle [judgment]: topics of local interest (events, services,
  guides for residents) with local images; the editorial team keeps the
  tone and calendar sensitivities in line with
  [uae-market](../../../uae-market/SKILL.md).

## Measure

- Search Console has a Discover performance report: impressions,
  clicks and CTR for content shown in the last 16 months, above a
  minimum impressions threshold. [S9506]
- Expect spikes. Google lists changing interests, content types and
  updates as causes of swings. [S9506] Read a drop against the
  [traffic drop playbook](../../playbooks/traffic-drop-diagnosis.md)
  only if search traffic fell too.

Trap: rewriting a page that did well on Discover to "repeat" it; the
traffic came from interest, not from a formula.

## Choosing

- Discover-ready articles: fits publishers and brands that post
  regularly with strong images; does not fit a brochure site with five
  pages.
- Search-first content: fits most clients; near alternative to
  Discover work, because the same quality work serves both.
- Web stories or video: fit visual brands; do not fit text-only
  advice firms.
- Paid social to gain the same reach: fits a launch date; does not
  build Discover eligibility.
