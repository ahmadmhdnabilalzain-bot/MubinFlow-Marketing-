# Playbook: make ID cards, lanyards and access passes

## Trigger

A client wants staff ID cards, visitor or event passes, access badges
or lanyards. The output is artwork for a card the client's printer or
a card supplier produces. It is a staff or event badge, never a
government identity document.

## Inputs

Staff or attendee list (client-held), photos with consent, the access
levels, the card system in use (plain, barcode, magstripe, contact or
contactless chip), the printer or supplier's template.

## Steps

1. Ask what reads the card: eyes only, a barcode scanner, a magstripe
   reader, a chip or contactless reader. Done when the reader is on the
   job note. Chips and antennas decide what may be punched and where
   art may go.
2. Size: CR80, the credit-card size; ISO/IEC 7810 ID-1 is 85.60 x
   53.98 mm [S5207], often rounded to 85.6 x 54. Thickness is usually
   30 mil, about 0.76 mm [S5207] [S5208]. Done when the template is the
   supplier's own, not ours.
3. Orientation: landscape for a card read at arm's length by guards or
   scanned by readers, portrait when the card hangs on a lanyard
   (people read the face at chest height). Done when the choice states
   why.
4. Slot or no slot. A slot punch is a hole for a lanyard clip: about
   14.7 x 3.2 mm, 5 mm from the edge, keep text and logos out of a
   24.9 x 13.3 mm zone centred on that edge [S5206]; another maker
   uses 9/16 x 1/8 in, 3/16 in below the edge [S5207]. The two
   figures differ: use the supplier's. A clear holder needs no slot
   [S5207]. A contactless card hides an antenna; punch only cards made
   for it [S5206]. Done when the keep-out zone is drawn on the template.
5. Bleed and safe: 1/16 in (about 1.6 mm) bleed and a safe line 1/8 in
   inside the edge for one maker [S5206]; another gives a safe area 0.1
   in (2.5 mm) from the edge [S5207]. Ask the supplier; start from
   2 mm bleed and 3 mm safe [judgment]. Keep 2 mm clear around an
   exposed chip [S5206]. Done when the supplier's figures are on the
   spec.
6. Face hierarchy, in this order: photo, name, role or access level, the
   organisation mark, the ID number or code, validity. Name at 8 pt
   or more on a 54 mm card; role at 6 pt or more [judgment]. Arabic
   names go through the Arabic read-back in
   [Arabic setting](../../frameworks/arabic-setting-and-kashida.md); both
   names on the face if the client wants both.
7. Photo rule: plain background, face centred, head about two thirds of
   the photo height, 300 ppi at final size, same crop on every card
   [judgment]. Done when three samples from the list share the crop.
8. Colour-code access zones with a second signal: a colour band plus a
   letter or icon, because colour alone fails for colour-blind staff
   and in poor light. Done when each level has colour and letter.
9. Barcode or QR: dark on light, quiet zone, module size tested on the
   real card (see [vCard and QR](../../playbooks/make-the-vcard-and-qr.md)).
   The code
   holds an ID the client's system looks up, never personal data.
10. Back: return address or phone, "if found", the validity line; no
    statement of legal status. Done when the back says "staff badge".
11. Lanyard: stock widths 10, 15, 20, 25 mm; sublimation printing gives
    full colour and gradients [S5231]; artwork is a long strip with a
    repeat, the supplier's instruction sheet per width. Done when the
    repeat length and the clip type are on the spec.
12. Print method: direct-to-card leaves a thin white border; retransfer
    runs edge to edge [judgment]. Ask the card printer which and design
    for the border if direct. Done when edge art is either safe or the
    method is named.
13. Proof three real cards: longest name, an Arabic name, a lowest
    access level. Done when each is signed.

## Decision points

- Emirates ID imagery, a government crest, a regulator's logo on the
  card: restricted; `compliance` first.
- Staff photos from social media: refused; use only supplied photos
  with consent (see [UAE angle](../../uae.md)).
- A client asks for the agency to hold the staff list: no; the list
  stays with the client, deleted from our working files at hand-off.
- Security-grade features (hologram overlay, UV): the supplier's; the
  client decides and pays.

## Quality gate

Supplier template used; keep-out zones drawn; Arabic read-back passed;
access shown by colour and letter; code holds an ID only; back says
"staff badge"; three samples signed; no statement of legal status.

## Choosing

- 80 staff, a plain office: print on the client's own card printer,
  portrait, slot or holder. Not a supplier run for 80.
- A 3,000-person event with scanning: supplier run, landscape or
  portrait with QR and a lanyard. Not hand-printed.
- A building with contactless doors: a chip card from the access
  system's supplier; our artwork fits their template. Not a punched
  slot on a contactless card.
- A one-day visitor pass: paper or PVC with a clip; barcode for the
  gate. Not photo ID cards for each.

## Worked example (invented): Falaj Logistics, Ras Al Khaimah

Brief: 140 drivers and warehouse staff, a three-level access system,
contactless doors, summer heat, lanyards.
Card: portrait CR80, no slot (contactless), holder with a lanyard;
photo top, name in Arabic and English, role, colour band plus the
letters W, D, S for warehouse, driver, supervisor; QR holds the staff
number. Lanyard 20 mm, sublimation, repeat of 90 mm, a safety break
clip (the supplier's). Why not slot: the antenna [S5206]. Why not
landscape: the cards hang on chests.

## Effort

Four hours for the template, plus the client's list and photos.
