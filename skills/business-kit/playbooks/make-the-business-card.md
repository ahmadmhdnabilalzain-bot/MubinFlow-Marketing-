# Playbook: make the business card

Verified: 2026-12-14 (Wikipedia pages on ISO 216, cards, bleed and
bleed read today; not the ISO text).

## Trigger

The kit list has a business card for one or more people and the
direction is signed ([find the direction](find-the-direction.md)).
Facts come from the signed data sheet, one row per person.

## Inputs

The direction sheet, data sheet rows for each person (name, title,
direct line, email, both languages, the person's agreement),
`brand-guidelines` and the identity files, the printer's sheet, the
QR choice.

## Ask before drafting (logo package)

In the logo package the cards start after the client confirms the logo,
and nothing is drafted until these are answered. The client chooses;
the agent never assumes. The agency makes the cards for three names
(LEDGER 4hx) and hands over the editable template (4hy), so the client
or any print shop adds the next names
([editable sources](deliver-editable-sources.md)). A name beyond three
goes to the Account Manager as a new order.
The print numbers (margins, type sizes, QR size) are in
card bans (`docs/standards/card-bans.md`); this playbook does
not restate them.
1. Faces: two by default (4tb); where the client chose English and
   Arabic, one on each. One face only when the client asks. Done when
   the answer is on the data sheet.
2. QR code or not. If yes, ask for the link and who owns it; decode
   the written code in code before hand-over. Done when the link is on the
   sheet with status `confirmed by client`.
3. Language: the order's answer, asked of every client before work
   starts (5bf); none is added or dropped. Done when each face has its
   language.
4. Size: state the UAE standard, 90 x 50 mm [S40609], and ask the
   client to approve it or give their own. Their printer's sheet wins.
   Done when the size is on the sheet.
5. Per person: name, title, one direct phone, email on the client's own
   domain, website. Ask for an address only for a retail or clinic
   client (card-bans 43). Fill any detail already on the licence or
   the sheet, then ask for the rest. Done when each row is `confirmed
   by client`.
6. Three drafts, each a different direction; the client picks one and
   the finished card is built from it on both faces.
   Done when the pick is on the job note.

## Steps

1. Say what the card is besides a card, in one line taken from the
   direction: a sample, a pass, an appointment card, a title block.
   Read [studied cards](../frameworks/studied-cards.md) for how
   `oteyza.md` and `doctors-studio.md` do it. Done when the line is
   on the job note, or the note says plainly that this card is a
   quiet standard card and why.
2. Give each face one job, within the faces the client chose above.
   Where the client chose English and Arabic, the card takes two faces,
   one language each, facts on both, with feeling carried by stock and
   one finish; only the bilingual wordmark may appear on both. Decide
   which face is the front by the first reader. Done when each face
   has its job and the front is named.
3. Cut the facts. Name, role, company, and two ways to reach the
   person; everything else needs a reason. A QR to a contact page
   holds the rest. Done when every remaining line is copied from the
   sheet with status `confirmed by client`.
4. Get the printer's sheet and ask what boards it holds: dyed,
   uncoated, textured, duplexed. Fix size, bleed and safe margin
   from that sheet. 90 x 50 mm is the UAE standard [S40609];
   a square or die-cut card is chosen only for the reasons in the
   studied-cards framework. Done when trim, bleed and board are
   written from the sheet.
5. Choose where the one finish goes: an edge, a dot, a blind mark, a
   die-cut, in the manner of `lux-capital.md` and `capt.md`. Foil or
   emboss on small Arabic is refused [judgment]. Done when one
   finish is named and asked of the printer in writing.
6. Compose both faces at once on one grid, the Arabic as its own
   composition. Set type small with wide margins: the sizes and the
   6 to 8 mm edge margin follow card bans (items 2, 26, 27, 39; ruling
   5). A legal line counts as a contact detail, with the same 6.5 pt
   floor. Use the identity guide's smallest size for the mark. No
   tracking on Arabic and no justified text. Done when both faces
   exist as rendered pictures at actual size.
7. Look cold: the two faces at 1:1 beside the nearest two studies,
   then in a stack of other cards. Ask which face a holder would
   show someone. Done when the weakest element is named and fixed
   or removed. Then run the first-read panel below. Done when the
   panel verdict is written in the hand-off note.
8. Decide what varies across people, if anything: board colour by
   branch, a number, a crop of the device. Build one master per
   language and let the sheet drive the set, so a new person is a
   new row. Done when the master changes once and every card
   follows.
9. QR, if chosen: follow [QR code](make-the-qr-code.md); at most 14 mm
   on a card (card-bans 92), quiet zone four modules [judgment]. It sits on a
   facts face, never across the feeling. Done when the code decodes to the
   payload from the rendered file.
10. Run the Arabic read-back on every Arabic face at actual size.
    Done when the report passes, or the type has been enlarged or
    re-weighted until it does.
11. Export: print PDF with bleed, marks and any finish plate from
    the print step, a web PNG and the editable source.
    Done when the preflight report is saved.
12. Proof each person's card: every contact line matches the sheet
    character for character. Done when a second pass by the
    automated check, not yours, ticks each line.

## Three name forms

One person has three name forms, kept in one table on the data sheet,
each with a status. Passport form: as printed, client-confirmed, for
contracts and forms. Card form: as confirmed for the card and the
email signature. Arabic form: as confirmed in Arabic, for the Arabic
face. Never merge the three or fix one from another.

## First-read panel (blind model readers) [judgment]

Reading order depends on contrast, size and position, and a render at
print size carries all three. No person is in the loop (4er); the
panel is automated.
1. Render each face at 1:1 on its own, and once in a stack picture with
   other cards.
2. Give each face, with no brief, to at least three independent model
   readers, the second check by Claude Opus (4mn); an Arabic face
   goes to the `gulf-reader`. Fixed prompt: "Name the first thing
   you read, then the second, then what this card is for." The time-box
   is a one-line answer.
3. Tally the first and second reads across the readers.
4. Pass when two of three name the intended first (the name, or the
   company on a sample card) and the intended second (the way to reach
   the person). If two of three name the logo, a finish or the QR first,
   reduce that element or move it, render again and re-run the panel.
5. Record the prompt, each reading and the verdict in the hand-off
   note. Write "read by model readers"; never say a person tested it.
6. Residual risk, written in the note: a model reader may not weigh
   finish or paper feel, so the finish is judged from the studied
   cards, not by the panel.
To show which face leads for each holder, run steps 1 to 4 on the Arabic
face for an Arabic-speaking holder and on the English face for an
English-speaking one; each must put its own name first on its own face.

## Decision points

- A person has two titles: one per card unless the client says so.
- Name too long for the line: reduce the size within the minimum or
  break at a natural point; never shorten, re-spell or stretch the
  name.
- Many field staff and frequent reprints: keep the format standard
  and the idea in the stock; skip die-cuts.
- Personal mobile on a card: needs the person's agreement on the
  sheet.
- The client wants every service, handle and number on the card:
  show the cut version beside the full one at actual size and let
  the two pictures argue; offer the QR.
- The client wants a stamp image on the card: artwork only, and only
  if the client chooses; see [stamp artwork](make-the-stamp-artwork.md).
- Stock weights, finish limits and print lines by category:
  [card production notes](../frameworks/card-library.md).

## Quality gate

The card's line from step 1 is visible in the object; each face has
one job; one finish; contact lines match the sheet; Arabic is
shaped, right to left and passes the read-back at size; the QR
scans; colour on screen, PDF and the printer's proof agree within
the tolerance the printer states, with CMYK from the kit as a
starting point only.

## Output

`design-deliverable` lines for the card: print PDF, web PNG,
source; the print spec in the hand-off note.

## Failure modes

- Logo, six lines, a pattern behind them: the average card.
- The Arabic face made by flipping the English one, or Arabic
  tracked out to match a Latin line.
- Contact details in blind or tone-on-tone print: felt, not read.
- A card ordered before the proof is signed; the run is wasted.
- Rich black or tiny reversed Arabic filling in at press.
- A person leaves; a note on the sheet marks the card withdrawn.

## Effort

First master with both faces: half a day to a day; each extra
person: minutes after the sheet.

## Choosing

- Two faces, facts on both (4tb): English and Arabic where the client
  chose both.
  One face: only when the client asks, and the facts are then few.
- Quiet standard card on a good board: a professional practice.
  Misfit: a brand whose card is a sample or a pass, which takes a
  die-cut or finish chosen from the studied cards.
- Foil or emboss: Latin or large Arabic marks only. Misfit: small
  Arabic, which loses joins and dots.
- QR on the card: a person with a contact page. Misfit: a card with no
  space for 14 mm and a quiet zone.

## What the client must give

The confirmed logo, the answers above, each person's five details
(name, title, one direct phone, email, website; an address only for a
shop or clinic), the QR link if chosen, and the printer's sheet if they
have a printer.

## Sourced figures and traps

- The UAE standard card is 90 by 50 mm [S40609]; the printer's sheet
  wins.
- Bleed: metric bleed is generally 2 to 5 mm, about 3 mm as standard;
  printers differ, so the printer's figure wins [S15815]. A 3 mm bleed
  on 90 by 50 trim makes a 96 by 56 mm file [S15815].
- Trap: a card made for a wallet or holder of another size; check the
  holder the client uses.
- Trap: a border or frame near the trim looks uneven after cutting and
  is banned (card-bans 13).
