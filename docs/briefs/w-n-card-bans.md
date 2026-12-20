ROLE: WORKER

# W-N4: the business-card blacklist, as code (LEDGER 4tb)

Branch: claude/w-n-logo (yours), after W-N3; merge
origin/claude/keen-hawking-l3f8cw first. Push only there. No pull
request. Time limit: 4 hours. Report to the lead session
session_01CnH9worjd2ZkRvrkfhLwFb.

## Goal

The owner gave 100 things top brands never do in business-card
layout (part 3, word for word). The lead's rulings are part 2. File
them as a standard every card agent carries (4su) and enforce every
machine-checkable item in the business-kit card generator.

## Done when

1. `docs/standards/card-bans.md`: part 3 verbatim (wrapped to 78
   characters), then part 2.
2. Every seat in a logo order that touches cards carries the file
   through the door (W-T3's rule set; a coverage test fails if one
   lacks it).
3. Machine checks in the card generator and its gates
   (packages/business-kit or tools/lib/logo-*), each with a planted
   fault: ink coverage (1, ruling 2); trim margin at least 6 mm (2,
   74); one alignment system per face (6, 7, 9); name to details gap
   12-18 pt (11); no borders, frames, dividers, ribbons (12, 13, 22);
   QR at most 14 x 14 mm, monochrome, corner-anchored, no label art
   (15, 53, 91, 92); no social icon rows, taglines, services, badges,
   photos, partner logos (3, 16, 17, 96, 97); type sizes (26, 27,
   ruling 5), at most two weights (29), no ALL CAPS without tracking
   (33), no caps on emails (34), no underlines (35), no prefixes
   "Email:" "Tel:" etc. (36), no separators (37), phone grouping
   +971 50 123 4567 (41, 63), one phone (42), no free-mail domains
   (49, ruling 6), no tracking URLs or https://www. (50, 51); faces:
   EN face LTR and AR face RTL with mirrored grids and equal margins
   (56, 62, 69), no tracking on Arabic (58), Arabic never smaller in
   optical size (60, 68), Latin handles stay Latin (72); colour: at
   most two colours (76), no pure #000000 or default primaries (80,
   93, ruling 3), contrast of small text at least 7:1 (52, 79, 88),
   identical colour values on both faces (87); production: vector
   master, no RGB transparency, CMYK values set (98).
4. The rest (balance, focal point, taste) goes into the held judges'
   rubric.
5. Live run (4kg): regenerate the cards of the scenario order
   through the new gates, render both faces in EN and AR as PDF and
   PNG; file docs/verification/w-n4-card-bans.txt with each gate's
   output, and look at every face yourself.

## Out of scope

Our own MubinFlow cards and logo (4sb). LEDGER.md, HANDOVER.md,
org/ledger-*.

## Report (LEDGER 4st)

Per claim: command, filed output, live run path, every gap.

## Part 2: the lead's rulings

1. Scope: every business card we make for a client and every agent
   that works on it (4su). Signatures and stamps keep their own
   rules; where a card rule fits them (margins, colours, no
   ornaments) it applies there too.
2. Item 1 counts marks and text as ink. A solid card colour or
   coloured stock is not ink; graphics, patterns and full-bleed
   pictures are (20).
3. Item 93: the client's own palette leads (4sf: client work keeps
   its concept's palette). Where the palette calls for black, use a
   deep near-black such as #0A0A0C, never #000000; gold is the
   owner's example, not a required accent.
4. Item 56: the default card is two faces, English on one and Arabic
   on the other (we write EN and AR by default); only the bilingual
   wordmark may appear on both.
5. Sizes: English details 6.5-8.5 pt and name 9.5-12.5 pt as listed;
   Arabic details 7.5-9.5 pt and Arabic name at least the English
   name's optical size, with line height that never clips tashkeel
   (60, 64). Screen rules (16 px Arabic body) do not apply to print.
6. Item 49: we never print a free-mail address. If the client has
   only one, the card carries the phone and website, and the guide
   tells the client why; we guide on domains but never sell them
   (4rz).
7. Item 51 names a sample domain; read it as the client's domain.
8. Item 71: no Hijri date unless the client is a government entity
   (and then as its rules say). UAE only (4fq).
9. Where an older rule is stricter, the stricter rule wins (4se).

## Part 3: the owner's list, word for word

It is filed with this brief at docs/briefs/attachments/w-n-card-bans-list.md.
