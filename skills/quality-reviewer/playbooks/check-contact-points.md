# Playbook: check that phone numbers, URLs and QR codes resolve

## Trigger
Any piece, film end card, design export or creator post that
carries a phone number, a WhatsApp number, a web address, a short
link, a QR code or a handle. Run it in the last step before a
verdict, on the export that will be released, never the master.

## What the agent can and cannot do
You cannot dial or message: contacting people is not ours. You read
the string on the piece and compare it with the approved string; the
web reader (`web-read`) opens each address on a phone profile
(`site-runtime`). No tool of yours decodes a QR: ask for the decoded
string from the export, with its tool and date. A contact point with
no contact test is `held: contact test`, never `pass`. A typo in a digit is
critical, as a changed price is.

## Inputs
The export file (or the frame of the end card), the approved contact
sheet (the number, address, handle, link and destination page the
client signed), the claims log, the delivery sheet, and the host's
link check if present.

## Steps
1. **List every contact point on the export**, by timecode or
   placement: phone, WhatsApp, URL, short link, QR, handle, email.
   Done when each has a row.
2. **Compare by string with the approved sheet**: digit by digit for
   numbers (country code +971 or the local 0 form as the sheet says);
   character by character for URLs and handles. Arabic-Indic digits
   and Western digits are the same number written two ways; check the
   sheet allows the form used, and that Arabic and English end cards
   agree.
3. **Check what the string should do**, from the sheet: a phone
   number rings the right department (a clinic's booking line, not
   the head office); a WhatsApp link opens the right business
   account; a URL lands on the page named, in the language of the
   piece; a QR leads to the same destination as the printed URL.
4. **Run the contact test** (see below) and record the tool. Phone
   and WhatsApp lines are string checks only; the client confirms
   the line is answered when they release (`LEDGER.md` 4a). Done when
   each row has a tool, a profile and a date.
5. **Check legibility on the export**: digits and URL readable at
   phone size and for the hold time (at least 2 seconds on a film end
   card, longer for a number a viewer must copy [judgment]); the number
   not under a platform interface area; a long URL not broken across
   lines in the middle of a word.
6. **Check the QR as an image**: dark on light, not recoloured or
   inverted unless the client's spec says it was tested; not placed
   over a busy picture; a margin round it [S34] (four modules is the
   usual figure [unverified], read it from the client's spec); not
   cropped by any export's safe zone; large enough to scan from where
   a viewer sits (for a screen shown at a distance, read the
   out-of-home `glance-reading.md` rule). A QR on a video the viewer
   watches on the same phone cannot be scanned by that phone: ask for a
   tap link or a short URL as well. [judgment]
7. **Record**: `pass: string equals sheet; contact test by <tool>,
   <date>` or `held: contact test`. A test older than the
   piece's last edit is void: the end card was re-exported.

## The contact test (automated)
- Phone: string check only; we place no call. The client confirms
  the line is answered in the hours stated and in the language
  promised.
- URL and short link: opened by the web reader on a phone profile
  with a throttled connection; it loads over HTTPS, lands on the
  named page in the right language, shows no staging or test
  banner, offer matches the piece, and the form or booking works to
  the thank-you page. Tracking parameters, if any, equal the media
  plan's.
- QR: the supplied decode of the exported file, at screen size and,
  for print, of the proof image; the decoded string
  equals the approved URL, and the destination is the same page as above.
- WhatsApp: the link's target and opening message equal the sheet;
  we send nothing.
- Expiry: a short link or QR with a date limit shows its expiry;
  the campaign end date must be before it.

## Choosing

- **Compare the string with the approved string**: every phone, WhatsApp
  number and handle; does not fit a number the client has not supplied,
  which is held, not guessed.
- **Open each address on the phone profile**: every link on a piece
  going live; does not fit a link behind a login, which is `unsure`.
- **Decode the QR from the export**: every QR; does not fit a QR seen
  only in the master.
- **Rule:** one string wrong means `fail`; nothing is dialled or messaged
  by this agent [judgment].
- **Trap:** testing the master or the staging link; the released export is
  the thing tested.

## Decision points
- A string differs from the sheet: `return`, critical, owner the maker
  of the end card.
- All strings match, no contact test yet: `hold`, owner and block named
  ([hold](hold-or-release.md)).
- A link that works only in one crop or only in English: return.
- A regulated piece whose approval QR must resolve (a clinic): the
  failure is recorded in the regulator rows (no compliance claim is
  made) ([regulator rows](../checklists/regulator-rows.md)).

## Failure modes
- Checking the master, not the 9:16 export where the QR is cropped.
- Trusting the designer's "I scanned it": only a tool run with a
  date counts.
- A number correct in English and one digit off in Arabic.
- A link to the home page, not the offer page.
- A QR generated by a free tool whose redirect expires; ask for the
  client's own domain redirect. [judgment]

## Worked example
Daleel Home Care, a 9:16 film, end card at 00:27 to 00:30: "Book on
WhatsApp +971 50 000 0000" in English and "daleel.example/ac" with a QR
in the corner. The sheet gives the same number and
`daleel.example/ac-service`. String check: number equals the sheet;
the URL is shorter than the sheet's (fail, one change: use the full
address). The QR sits 36 px from the right edge, inside the 9:16
interface area; margin on the export is two modules [unverified]. The
card holds 3 seconds. Verdict `return`, owner film editor with the
designer; contact test re-run on the new export.
