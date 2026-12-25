# Font licences in practice

Use when a client asks "can we use this font", when a font goes into a
logo, a PDF, an app or a shop's product, or when someone proposes a
paid font or a font from a free-font site.

Map: what OFL allows from "OFL allows"; limits from "OFL limits"; use
by medium from "By medium"; the process from "Before you ship".

Verified: 2026-12-14

## What was read

Every family in the four catalogue files has its `METADATA.pb` and its
`OFL.txt` read in the Google Fonts repository [S3], and read again
on 2026-12-14 ([read](google-fonts-read.md)) [S20700]. Result: all of them
are under the SIL Open Font License 1.1 [S1]; none is Apache or UFL.
Where a licence file is not read, the font is not in this pack. This is
reading for marketers, not legal advice; confirm with counsel before a
dispute or a product that sells fonts.

## OFL allows

The licence grants free permission to use, study, copy, merge, embed,
modify, redistribute and sell copies of the Font Software, under five
conditions [S1]:

1. The font cannot be sold by itself.
2. Copies bundled or redistributed keep the copyright notice and the
   licence text.
3. A modified version may not use a Reserved Font Name unless the holder
   gives written permission.
4. Authors' names may not be used to promote a modified version.
5. The font stays under the OFL; this does not extend to documents made
   with it.

The FAQ states that fonts may be used for books and print, logos and
other graphics, posters, business cards, stationery, video titling,
signage, t-shirts and similar work with no extra permission; the
artwork stays the author's [S2].

## OFL limits

- You may not sell the font file on its own, nor a "font pack" of OFL
  fonts alone [S1][S2]. Selling a product that bundles the font with
  software is allowed [S2].
- Web: use the fonts as webfonts. WOFF/WOFF2 conversion that leaves the
  data unchanged is not modification; many tools do not meet that and
  their output is a Modified Version [S2].
- Subsetting a webfont is modification; so is stripping layout code.
  It is allowed, but a Reserved Font Name may not stay [S2].
- Embedding in PDF or an app: allowed in full or as a subset; the
  restrictions on modification do not apply to a document [S2].
- The licence does not make a client's artwork open. Artwork made with
  the font keeps its own owner [S2].
- A trademark in a font name is a separate matter from the font file.

## By medium

- Website: allowed. Self-host WOFF2 or link the Google Fonts API.
  Keep the OFL text with any copy you redistribute [S1].
- Print and large format: allowed. No licence count by seats or runs [S2].
- Logo and wordmark: allowed by the OFL [S2]. Outline the text, but
  customise the letterforms too: a logo that is only a typed word in a
  popular font cannot be defended as a distinct mark. [judgment]
- Mobile app: allowed to bundle with the app; include the OFL text in
  the app's licences screen [S1][S2].
- Video and social: allowed (video titling is named) [S2].
- Merchandise and signage: allowed [S2].
- Selling the font or an edited copy as a product: an edited copy must
  be renamed if the family has a Reserved Font Name, and stays OFL.

## Before you ship

1. Open the family's `OFL.txt` in the repository and confirm "SIL Open
   Font License, Version 1.1". Done when the line is quoted in the job
   notes [S3].
2. Check Reserved Font Name in the file's copyright line. Done when yes
   or no is recorded. If yes and you will subset or convert, keep the
   original name table and bytes, or rename [S2].
3. Add the copyright notice and licence to the delivered package
   (`/licenses` folder or the app's notices screen) [S1].
4. For a paid font a client already owns: read its EULA for web, app and
   seat limits first; this pack does not cover paid licences.
5. Record the file hash and the date. Done when the delivery note lists
   family, version, source URL and licence.

Never take a font from a "free download" site without a licence file;
files there are often paid fonts re-uploaded. [judgment]

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.

## Read again (2026-12-14)

The OFL-FAQ, version 1.1-update8, was read at its source [S12500]:

- Webpages (2.1): allowed and recommended through `@font-face`, on
  your own server or from a webfont service.
- WOFF and WOFF2 (2.2): a change of format normally counts as
  modification, so a Reserved Font Name cannot stay; WOFF and WOFF2
  can be made without modification, so no rename is needed. Other
  webfont formats (2.3) count as modification.
- Enhanced fonts (3.3): adding glyphs or OpenType code makes a derived
  font that cannot be sold by itself; it may sit inside a larger
  product.
- Bundling (1.4): selling software that includes the fonts is allowed.
- Embedding in a document or program (embed): the licence text need
  not travel with a document; keep it with any font file you hand on.

Each family's own copyright line was compared the same day
([read](google-fonts-read.md)); re-read it before a delivery, because
a family can change licence in a later release.

## Choosing

Pick the delivery route by the brief. [judgment]

- Google Fonts CDN link: fits a fast prototype and a client with no
  privacy review. Does not fit a page that must work with no third
  party request, nor one that promises no external calls; and it adds a
  connection on a slow UAE mobile link. Near alternative: self-host.
  Read 2026-12-14 [S17806][S17807]: its `display` parameter should be
  set (not left at auto); `text=` returns a file up to 90 percent
  smaller for a logo or a heading; v2 takes variable axis ranges.
- Self-hosted WOFF2 (unmodified, or subset and renamed if the family
  reserves a name): fits every production site; first-party, cacheable,
  one connection. Costs a build step and a licence folder.
- Subset to Arabic plus Latin Basic: fits a site that uses one Arabic
  and one Latin face; typical saving is large, so measure. Does not
  fit a CMS where editors may type other scripts; keep the full
  range for those and use `unicode-range`.
- Outlined type in a logo: fits any logo. A live font in a logo file
  does not (the licence allows it, but the file breaks on another
  machine).
- A paid font a client already owns: fits only with its EULA read for
  web, app and seat limits; this pack does not carry paid licences.
- A free font from an aggregator site: never; no licence file means
  no licence.

Traps: renaming a subset that has no Reserved Font Name (harmless, but
breaks your own audit trail); dropping the OFL text from a delivered
`/licenses` folder; converting with a tool that changes the font data
and keeping a Reserved Font Name; trusting a "free for commercial use"
label with no OFL text beside the file.

Guidance for marketers, not legal advice.
