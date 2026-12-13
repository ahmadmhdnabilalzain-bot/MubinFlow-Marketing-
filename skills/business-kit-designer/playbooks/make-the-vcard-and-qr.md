# Playbook: make the vCard and the QR code

## Trigger

A card, signature, deck or sign carries a QR or a digital contact file.
The code writes the file; you decide its content and prove it.

## Inputs

Data sheet rows for the person or company, the QR destination the client
confirmed, the item the code sits on.

## Steps

1. Write the vCard as version 4.0 [S2]. Fields: `FN`, `ORG`, `TITLE`,
   `TEL`, `EMAIL`, `URL`, `ADR`, optional `PHOTO`. Done when the file
   opens in a reader and each field matches the sheet.
2. Carry the Arabic name as a second `FN` with a `LANGUAGE` parameter,
   tied to the first by one `ALTID` value, because `FN` may repeat and
   those two parameters mark alternative representations [S2]. Phones
   may drop the second `FN`; also put the Arabic form in `NICKNAME`, and
   test on iOS and Android [judgment]. Done when both phones show a
   sensible name.
3. Fold lines at 75 octets and use CRLF line ends [S2]. The limit is
   in octets (bytes), not letters: in UTF-8 an Arabic letter is two
   octets, a space or a Western digit one, and the property name and
   parameters count too. A multi-octet letter is never split: fold
   before it. The fold is CRLF then one space; that space counts in
   the next line's 75. Worked: `NOTE;LANGUAGE=ar:` is 17 octets, so 58
   remain on the first line, and the next letter that would reach 76 starts
   the continuation line. Count with a script (octets of each physical
   line, not characters) and save the count. Done when no line passes
   75 and a strict reader accepts the file.
4. Decide the QR payload: the vCard itself, a link to the client's
   contact page, or the web address. A link survives a changed phone
   number; a vCard works offline. Done when the choice and its reason are
   written on the sheet.
5. Confirm the destination with the client. The client controls the link;
   if the site moves, printed codes break. Ask for a stable address or a
   redirect they own. Done when the destination is `confirmed by client`.
6. Choose the version from the payload bytes and the module size from
   the printed width, and write both sums on the sheet
   ([print arithmetic](../frameworks/print-arithmetic.md)). Then
   generate the code at error correction level M or higher; M, 15 per
   cent, is the level most often chosen, and Q is 25 per cent [S4].
   Use Q where a logo or finish may damage it. Black on a light ground
   with a contrast check; quiet zone four modules; 20 mm minimum on a
   card [judgment]. Done when the code is written as SVG.
7. Scan-back gate: decode the written file in code and compare the text
   to the payload; then scan the printed proof on two phones. Done when
   both agree and the log shows the phones. A failing code returns to
   step 6; it never ships on a guess.
8. Never recolour or round a code to match the brand without a scan test;
   a logo in the middle needs level Q or H and a fresh test.
9. Tracking links in a code are the client's call and are disclosed to
   them first.

## Decision points

- Long payload makes a dense code: shorten it with a link before making
  the code bigger.
- Contact page does not exist yet: build the code to a page the client
  has created and confirmed; never to a placeholder.
- A code on a roll-up: size by viewing distance, not the card rule.

## Quality gate

Decode equals payload; two phones scan the proof; destination confirmed;
vCard opens on both phone families; Arabic name present in a form each
phone keeps.

## Output

SVG code, `.vcf` file, and the scan log, delivered with the item.

## Failure modes

- A code scanned only on the screen it was made on.
- A destination that redirects through a staging site.
- A vCard with a photo larger than the signature limit of the mail it
  travels in; leave `PHOTO` out for email use.

## Effort

An hour per person set; the scan test is the slow part.
