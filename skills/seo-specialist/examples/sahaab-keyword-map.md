# Example: keyword map for Sahaab Skin Clinic (fictional)

Artifact `keyword-map` built to the [template](../templates/keyword-map.md).
All volumes are illustrative, not from a tool export.

## Header

Client: Sahaab Skin Clinic, Jumeirah, Dubai (`sahaab.example`). Market:
Dubai, UAE; English and Arabic researched separately. Date: 2026-12-06.
Goal from the `client-brief`: 55 to 95 new consultations a month at no
more than AED 260 each. Site today: English only.

## Method note

Seeds from the clinic's treatment list, WhatsApp enquiry wording from
Faisal, Search Console queries, and the results pages for each head
term. Clusters formed by overlap of the top 10 results (at least 4
shared URLs). Arabic researched on its own; mixed-script phrases kept.
Excluded: injectable brand terms and outcome phrases that need regulator
approval before the clinic can publish claims; the content is routed to
Dr Reem first.

## Clusters

### C1 laser hair removal (English)
- Head term and variants: laser hair removal dubai; laser hair removal
  jumeirah; laser hair removal price dubai.
- Intent: commercial plus local. Volume: 2,400 a month (illustrative).
  Trend: steady, higher in autumn.
- SERP: map pack, six clinic service pages, two price guides, a video.
- Target URL: `/en/laser-hair-removal/` (exists, thin; 180 words).
- Position today: 14 for the head term. Cannibalisation: none.
- Action: optimise and expand: doctor-reviewed content, session counts,
  price range with "from" wording the clinic can honour, FAQs, booking
  block. Priority 1.

### C2 laser hair removal (Arabic)
- Head term and variants: إزالة الشعر بالليزر في دبي (laser hair removal
  in Dubai); ازالة الشعر بالليزر دبي (same, without hamza on alef);
  ليزر ازالة الشعر جميرا (hair-removal laser, Jumeirah).
- Intent: commercial plus local. Volume: 1,100 combined (illustrative).
- SERP: map pack and directories; fewer clinic pages in Arabic.
- Target URL: `/ar/laser-hair-removal/` (to create). Action: create with
  native copy, not a translation; hreflang pair with C1. Priority 1.

### C3 acne treatment
- Head term: acne treatment dubai; acne scar treatment dubai. Intent:
  commercial. Volume 1,500 (illustrative). SERP: service pages and two
  guides. Target: `/en/acne-treatment/` (exists). Position 22.
- Action: optimise; separate page for scars only if the results show
  separate pages for it (they do: three). Priority 2.

### C4 pigmentation
- Head term: pigmentation treatment dubai; melasma treatment dubai.
  Intent: commercial. Volume 1,300 (illustrative). SERP: service pages,
  two guides, a video. Target: `/en/pigmentation/` (to create).
- Action: create; link a guide on causes to it. Priority 2.

### C5 informational guides (cluster hubs)
- Terms: how many laser sessions needed; does laser hair removal hurt;
  causes of pigmentation. Intent: informational. Volume 3,900 combined
  (illustrative), but AI answers appear for several, so click value is
  lower ([zero-click](../frameworks/zero-click-ai.md)).
- Action: write three guides reviewed by Dr Reem, each linked to its
  service page. Priority 3.

### C6 brand and local
- Terms: sahaab clinic; sahaab skin clinic dubai; سحاب (the name in
  Arabic script, if the clinic uses it). Not counted in non-brand.
- Action: protect: Business Profile, `Organization` markup, Arabic brand
  spelling variants in titles.

## Cannibalisation list

`/en/services/` and `/en/laser-hair-removal/` both mention laser hair
removal in titles. Winner: the service page; change the hub title to
"Treatments" and link to each service.

## Not pursued

Booking-form terms with no volume; "dermatologist near me" (handled by
the profile, not a page); terms about prescription products.

## Hand-offs

Copywriter briefs B-01 to B-04 (C2, C4, two guides). Web-developer
change set CS-01: hreflang, `/ar/` folder, title changes for C1 and C3.
Compliance review before publication: medical review by Dr Reem on every
page; claims check against the healthcare advertising rules
([compliance](../../compliance/SKILL.md)).
