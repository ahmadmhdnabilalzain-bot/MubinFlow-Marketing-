# Digital business card: page, QR, vCard and NFC tag

Verified: 2026-12-17 (the pack's own kit writer read; method only).

A logo order makes no digital card page; the kit service may.

Use when: a client asks for a card people can scan, tap or open on a
phone instead of, or beside, the printed card. Not for: the printed
card (see [guideline to kit](guideline-to-kit.md)) or a card that
needs a live service such as view counts or a wallet pass; those need
an account the client holds, so they are named, not promised.

Map: the page from "The page"; the tag from "The NFC tag"; the proof
from "Proof"; the choice from "Choosing".

## The page

The kit writes one self-contained page per person and language
(`card/<n>-en.html`, `card/<n>-ar.html`, Arabic right to left).

- Rule: the page carries save-contact, call, email, WhatsApp and web
  as plain links, and the QR carries the vCard itself, so a scan
  saves the contact with no network. No script, no tracker, nothing
  fetched from elsewhere.
- Starting point: the signed data sheet's confirmed people only; a
  held fact never prints, here or in the QR.
- Trap: a QR that points at a page the client has not published dies
  with the page; the vCard QR does not.

## The NFC tag

`nfc/<n>.json` holds the vCard as a MIME record and the web address
as a second record. An NTAG215 holds about 492 bytes of payload; the
file says whether the vCard fits.

- Rule: write the MIME record when it fits, else the address, or a
  larger tag. The client writes the tag with a writer app; we sell
  and ship none.
- Trap: a tag is written once in the field; the client reads it back
  on its own phones before it is stuck on anything.

## Proof

The kit's own check decodes the QR from the written page and matches it
to the button's vCard before the page is written; open the page offline
in each language. The client scans with its phones and taps the tag,
else the hand-off says "not checked on a phone".

## Choosing

- Fits: a team that hands cards at meetings and wants no app.
- Does not fit: a brief that needs lead capture into a CRM, view
  counts or a wallet pass. Lead capture goes through the CRM
  connector, with the client's own key; counts and wallet passes
  need the client's accounts and are open gaps in the brand matrix.
