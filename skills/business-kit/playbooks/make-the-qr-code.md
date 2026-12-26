# Playbook: make the QR code for print

Verified: 2026-12-14 (the Denso Wave QR pages read that day).

## Trigger

A printed card, deck or sign carries a QR. It is a link to the client's
own website and nothing else (owner's ruling).

## Inputs

The website address the client confirmed, the item the code sits on.

## Steps

1. Take the payload: the web address, as a link. A link survives a
   changed phone number. Done when the address is on the sheet.
2. Confirm the destination with the client. The client controls the link;
   if the site moves, printed codes break. Ask for a stable address or a
   redirect they own. Done when the destination is `confirmed by client`.
3. Choose the version from the payload bytes and the module size from
   the printed width, and write both sums on the sheet
   ([print arithmetic](../frameworks/print-arithmetic.md)). Then
   generate the code at error correction level M or higher; M, 15 per
   cent, is the level most often chosen, and Q is 25 per cent [S4].
   Use Q where a logo or finish may damage it. Black on a light ground
   with a contrast check; quiet zone four modules; on a card at most
   14 mm (card-bans 92), so a short link only
   ([print arithmetic](../frameworks/print-arithmetic.md)) [judgment].
   Done when the code is written as SVG.
4. Scan-back gate: decode the written file and the rendered proof in
   code and compare the text to the payload. Done when both agree and
   the log is saved. The client may also scan the printed proof; a scan
   nobody did is written "not checked on phones". A failing code returns
   to step 3; it never ships on a guess.
5. Never recolour or round a code to match the brand without a scan test;
   a logo in the middle needs level Q or H and a fresh test.
6. No tracking links in a code: the link goes to its plain address.

## Decision points

- Long address makes a dense code: ask the client for a shorter one
  before making the code bigger.
- The page does not exist yet: build the code to a page the client has
  created and confirmed; never to a placeholder.
- A code on a slide: size it for the back row, not by the card rule.

## Quality gate

Decode equals payload from the rendered proof; destination confirmed;
size, quiet zone and contrast recorded.

## Output

SVG code and the decode log, delivered with the item.

## Failure modes

- A code scanned only on the screen it was made on.
- A destination that redirects through a staging site.

## Effort

Minutes per code; the decode check is the slow part.

## Choosing

- Short address: a card or slide needing a large margin of error.
  Misfit: a page that does not exist yet; never a placeholder.
- Size by viewing distance: a slide. Misfit: the card limit of 14 mm.

## Sourced figures and traps

- Quiet zone: Denso Wave says a white space of 4 modules is needed
  around the code [S83][S17201]; the margin is part of the size.
- Error correction: L about 7, M 15, Q 25, H 30 per cent of codewords;
  Denso Wave names M as the most often chosen [S4][S17201].
- Trap: a code that is decorated or distorted by image processing may
  not read, and Denso Wave says such a code cannot be called a QR Code
  [S17201]; scan every proof.
