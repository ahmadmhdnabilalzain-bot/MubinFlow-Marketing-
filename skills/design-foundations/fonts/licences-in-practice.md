# Font licences in practice

Use when a client asks "can we use this font", when a font goes into a
logo, a PDF, an app or a shop's product, or when someone proposes a
paid font or a font from a free-font site.

Map: what OFL allows from "OFL allows"; limits from "OFL limits"; use
by medium from "By medium"; the process from "Before you ship".

Verified: 2026-12-13

## What was read

Every family in the four catalogue files has its `METADATA.pb` and its
`OFL.txt` read in the Google Fonts repository [S3]. Result: all of them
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
