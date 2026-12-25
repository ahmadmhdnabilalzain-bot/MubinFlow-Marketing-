# SMS: characters per message, joined messages, Arabic

Advice only: not a service we sell.

Verified: 2026-12-14

Read when costing or writing an SMS: "how many characters before it
splits", "Arabic SMS length", "does the euro sign cost extra". Consent,
sender IDs and send windows are in the compliance pack's
electronic marketing file; this file only counts.

## Which standard says what
Both standards were opened as PDF and read with pdftotext on
2026-12-14, version 18.0.0 of May 2024, the latest on ETSI's server
([S16618], [S16619]); the 3GPP directory listing in [S826] cannot be read by a
tool. The 140 octet text message, the concatenated message with 8-bit
or 16-bit reference numbers, the 7-bit extension table and UCS2 all
appear as the file states.

- 3GPP TS 23.040 defines the message: a text message carries up to
  140 octets, and defines joined (concatenated) messages [S825].
- 3GPP TS 23.038 defines the alphabets: the GSM 7-bit default alphabet,
  its extension table and UCS2 [S826]. A pack that cites TS 23.038 for
  the 153 and 67 figures cites the neighbour: the joined-message
  figures are in TS 23.040 [S825].

## The numbers

- One message, 7-bit alphabet: 160 characters (140 octets of 8 bits
  hold 160 of 7 bits). One message, UCS2: 70 characters (2 octets each).
  Both are the 140-octet limit divided out; the spec text states the
  octets and the joined figures, not 160 or 70 [S825] [judgment].
- Joined messages: a 6-octet header is added to each part, so a part
  holds 153 7-bit characters or 67 UCS2 characters [S825].
- A joined message may have up to 255 parts: 39,015 7-bit or 17,085 UCS2
  characters at most [S825]. A UCS2 character is never split between
  parts [S825].

## Which alphabet a message uses

- Arabic text cannot be encoded in the GSM 7-bit default alphabet and
  must use UCS2 [S826]. An Arabic SMS is 70 characters in one part and
  67 per part when joined.
- One character outside the 7-bit alphabet switches the whole message
  to UCS2: a single Arabic letter, an emoji, a curly quote [judgment].
- The extension table holds, among others, the euro sign and the
  characters [ ] { } \ ^ ~ | [S826]. Each one counts as two: the
  displayable count falls by one for every extension character [S826].
  An English 150-character text with a euro sign and two brackets
  counts as 153 and still fits one 160-character message; three more
  such characters would be 156.

## Choosing
- Arabic offer to many numbers: write to 70 characters so it is one part;
  half the volume of a 120-character text.
- English text with a euro sign or brackets: count those twice; or
  avoid them.
- Message with a short link: count the shortened output length.
- Mixed Arabic and English in one SMS: treat it all as Arabic length.

## Counting rules to apply

1. Count in the gateway's own segment counter on the final text; the
   counts above are the standard, the bill is the gateway's [judgment].
2. Cost per part, not per message: a 71-character Arabic message is two
   parts of at most 67 [S825].
3. For a one-part Arabic offer keep to 70 characters, spaces and any
   [LRM] included; a link shortener counts as its output length.
4. Mixed Arabic and English in one SMS is UCS2 throughout: count it all
   at 70 and 67.
5. Do not use a rate, price per segment or operator fee from here: read
   the gateway's rate card on the day of the send.

## Worked case (fictional)

Sahaab Skin Clinic sends an Arabic reminder of 120 characters to 40,000
numbers. UCS2, joined: ceil(120 / 67) = 2 parts. The send is 80,000
parts, not 40,000. The same offer cut to 70 characters is 1 part:
40,000 parts, half the volume [S825][S826]. We send nothing: the
agent costs both and the client picks for their own send.

## Traps
- Emoji or a curly quote turning an English message into UCS2.
- Quoting 153 for Arabic; it is 67.
- Counting characters in the editor and not in the gateway.
- Trusting a cost estimate that ignores joined-message parts.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S825].
Not readable today (bot check, script-only page or empty): [S826]. Lines
resting only on them keep the earlier dated reading and are [unverified] until
the page is read.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
