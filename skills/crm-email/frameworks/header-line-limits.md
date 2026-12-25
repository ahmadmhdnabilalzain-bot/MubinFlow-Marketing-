# Header line length: 78 and 998, folding, and subject lines

Verified 2026-12-14 against RFC 5322 section 2.1.1 and 2.2.3 and RFC
2047 section 2 [S37504][S37505]. Companion to
[subject lines](subject-lines.md) and the
[rejection codes](rejection-codes.md).

## Limits [S37504]

| Limit | Value | Strength |
|---|---|---|
| Line, any part of the message | 998 | MUST not exceed |
| Line, recommended | 78 | SHOULD not exceed |
| Line plus CR and LF, SMTP | 1000 | many relays refuse more |
| One encoded-word (RFC 2047) | 75 | may not exceed |
| Line holding encoded-words | 76 | limit |

Lines are counted without the CRLF unless stated.

1. The limit counts the whole line, and a header line starts with
   its field name. `Subject: ` is 9 characters, `From: ` is 6,
   `List-Unsubscribe: ` is 18. The text you write gets 69 characters
   of a 78 line when it is a subject.
2. Whatever the platform adds counts in full: a `Re: ` or `Fwd: `
   from a reply, a `[TEST] ` its preview adds, a tag your own rule
   inserts. Measure the subject as sent, not as written.
3. Over 78 breaks a SHOULD and over 998 breaks a MUST. Fold any
   line that would pass 78: a folded header is legal, and unfolding
   is part of the standard.
4. Yahoo lists "header too big" (From, Subject, To) among its
   permanent policy rejections [S37502]. Long recipient lists and
   long subjects are where it happens.

## Folding [S37504]

- Folding inserts CRLF before a space or tab that is already a
  place where white space is allowed: between words, or right after
  the colon. A fold never goes inside a word.
- The continuation line starts with that space. Unfolding removes
  the CRLF only, so `Subject:` + CRLF + ` text` reads `Subject: text`.
- A long unbroken token (a URL in a `List-Unsubscribe` header, a
  tracking link) cannot fold; at 998 the line is invalid. Keep it
  short.
- Non-ASCII subjects (Arabic) are encoded as `=?UTF-8?B?...?=` words
  of at most 75 characters each; the next word goes on a folded line
  (CRLF and space). Never split one letter's bytes across two words
  [S37505].

## Worked case 1: a prefix pushes the subject over 78

Subject written: `Your Eid order ships Thursday: confirm your delivery
slot today` (63 characters). Counted with the field name:

| As sent | Characters | Line with `Subject: ` |
|---|---|---|
| no prefix | 63 | 72 |
| `Re: ` added by a reply | 67 | 76 |
| `[TEST] Re: ` (preview plus reply) | 74 | 83 |

The last line is 83: above the recommended 78, so fold it before
`today`: first line `Subject: [TEST] Re: Your Eid order ships
Thursday: confirm your delivery slot` is 77 characters, the second
is ` today`. Fix at the source: shorten the written subject so the
longest likely prefix still fits in 78 (here at most 58 characters
with a `[TEST] Re: ` prefix: 78 - 9 - 11).

## Worked case 2: Arabic subject

Subject: `عرض خاص لعيد الاتحاد: خصم 20٪ على جميع المنتجات هذا الأسبوع`
is 59 characters and 105 bytes in UTF-8. Encoded as base64 words
that keep whole letters together it takes three words of 72, 72 and
32 characters. `Subject: ` plus the first word is 81, so the word
goes on a folded line after `Subject:`; each folded line is a space
plus the word (73, 73, 33), all under 78. Check: every encoded-word
is at most 75, no letter is split, and a test message shows the
subject whole in Gmail and Outlook.
