# Fonts: approved, substitutes, licences, pairing

Verified: 2026-12-06

## When to use

Use when a brand's fonts must be applied in a tool that lacks them,
when a client has no approved font, when a font is chosen or replaced,
or before a font enters any file. Setting rules for Latin are in the
typography framework and for Arabic in the Arabic typography
framework; the licence terms are in the licensing framework. This file
is the governance around them: who approves, what stands in, what is
recorded.

## The approved set

1. The approved set is what the client's `brand-guidelines` name, with
   the licence holder and files. Write it in the tokens as three lists:
   approved fonts, approved substitutes, banned fonts.
2. A font not on the list is not approved, however close it looks.
   Ask the Creative Director to add it; do not drift into it.
3. Every approved font has a record: family, foundry, licence type,
   licence holder, seats or page views, files held, expiry. No record,
   not approved (licensing framework).

## Substitutes when a tool lacks the font

A tool lacking a brand font is common: a slide tool, an e-mail
builder, an ad network's text layer, a client's own system.

1. Search the approved substitutes first. A substitute is chosen once,
   per role, and signed off by the Creative Director, not found under
   deadline.
2. Choose by role and metrics, not by name: the same class (geometric,
   humanist, transitional serif), similar x-height, similar width. A
   narrower substitute reflows lines and breaks fixed boxes; test the
   longest real headline in both scripts (typography framework).
3. For the web, write a font stack: brand font, then the approved
   substitute, then a generic family. MDN advises at least one generic
   family name in every list because no font is guaranteed to be
   present [S70]. Check the layout in the fallback, not only in the
   brand face.
4. Open-licence defaults when the client has none and wants safe
   choices: Google Fonts families are under the SIL Open Font Licence
   and free for commercial use [S25]; the Arabic shortlist and the
   matched pairs are in the Arabic typography framework.
5. Where a substitute changes the look materially (a serif replaced by
   a sans), do not ship it as the brand: either export a flat image
   from the licensed font, or tell the Creative Director the asset
   cannot be edited in that tool.
6. Record every substitution in the deliverable's open items: tool,
   brand font, substitute, reason. A silent substitution is a brand
   change.

## Licences, in one pass

Details are in the licensing framework; the gate here is what to ask.

- Does the licence cover the use: desktop, web, app, e-book,
  broadcast, social image, video? They are separate licences.
- Who holds it: the client or the agency? Adobe Fonts allows client
  work in PDFs and images without a client licence, but the client
  needs their own to edit files with live fonts, and fonts cannot be
  embedded in apps or installed on servers [S26].
- Is the font shipped inside the file? Outline text only in logo files;
  for others send a flat export or the licence-covered font file.
- Does it hold every glyph: Arabic, Western digits, the dirham sign,
  diacritics? Test the actual strings.

## Pairing Arabic and Latin

The method for pairing is the Creative Director's framework, which the
`creative-director` pack owns; this pack applies the result. As the
designer you:

1. Take the pair the Director signed off for the brand; do not choose
   a new pair on a single asset.
2. Set each script on its own metrics: Arabic sized to the Latin by
   measured letter heights, with more line height, never tracked
   (Arabic typography framework, which holds the method).
3. Test the pair on a mixed line in the final export: brackets,
   digits and the currency form (Arabic typography framework).
4. If the brand has only a Latin font, propose the Arabic companion
   from the shortlist and record it for sign-off; do not ship an
   unapproved Arabic face.

## Worked mini-example

Sahaab Skin Clinic (fictional): brand Latin face is licensed for
desktop only; the Arabic face is Noto Kufi Arabic. The team builds
a story ad in a social tool that lacks the Latin face. Approved
substitute list (signed off earlier): Inter for Latin. Test: the
longest headline wraps in two lines in the brand face and two in
Inter. Decision: export the final from the desktop file with the
brand face as a flat image; use Inter only in the tool's editable
template. Open item written: "Tool lacks brand Latin face; template
uses Inter; deliverable exports use brand face". Licence line for
Noto Kufi Arabic: SIL OFL via Google Fonts [S25].

## Failure modes

- A system font silently replaces a missing brand font and no one
  notices until the client does.
- A licence for desktop used in a web page.
- A substitute chosen on looks, wider than the original, so the layout
  breaks in Arabic.
- Fonts packed in a file sent to the client who holds no licence to
  edit it.

## If results are bad, check first

Open the export and the font list of the file (the PDF font panel, or
the web inspector's rendered fonts). The font shown is the font used.
If it is not the one in the record, find where the substitution
happened.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Brand font missing in a tool: an approved substitute from the list.
  Not the closest-looking font you have.
- No approved font: ask the Creative Director to add one with a licence
  record. Not an open choice.
- A font that lacks Arabic or currency glyphs: pair a matching face
  and record it. Not a fallback to the system font.
- Print: embed or outline per the printer's spec. Screen app: confirm
  the licence covers it before upload (see licensing).
- Near alternative: a free font under an open licence; the cost is
  recognisability and the need to read the licence today.

## Traps

- A licence for desktop only used for web or app embedding.
- Faux bold in a tool that lacks the real weight.
- Substitute list not updated when the brand adds a weight.
