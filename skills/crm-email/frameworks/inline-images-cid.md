# Inline images: Content-ID and the `cid:` reference

Verified 2026-12-14 against RFC 2392, RFC 5322 and RFC 2045
[S40300][S40301][S40302]. Read when an email carries an image inside
the message itself (a logo, a signature picture, a banner sent as a
MIME part) instead of a hosted URL. Companion to
[email design](email-design.md) and the
[header limits](header-line-limits.md).

## The values

| Item | Exact form | Source |
|---|---|---|
| Header on the image part | `Content-ID: <id-left@id-right>` | [S40302] |
| The id inside the brackets | an addr-spec: `id-left "@" id-right` | [S40300] |
| Reference in the HTML | `<img src="cid:id-left@id-right">` | [S40300] |
| Brackets in the reference | none: `cid:` plus the id only | [S40300] |
| Uniqueness | globally unique, one id per body part | [S40300] |

Verbatim, RFC 2392: "content-id    = url-addr-spec" and
"url-addr-spec = addr-spec  ; URL encoding of RFC 822 addr-spec"
[S40300].
Verbatim, RFC 5322: "msg-id          =   [CFWS] "<" id-left "@"
id-right ">" [CFWS]" [S40301]. Verbatim, RFC 2045: "id := "Content-ID"
":" msg-id" [S40302].
Verbatim, RFC 2392: "Both message-id and content-id are required to
be globally unique." [S40300].
Verbatim, RFC 2392: a cid URL becomes a Content-ID "by removing the
"cid:" prefix, converting the % encoded character to their equivalent
US-ASCII characters, and enclosing the remaining parts with an angle
bracket pair" [S40300].

## Numbered check

1. The header reads `Content-ID: <name@domain>`: angle brackets, one
   `@`, text on both sides. A bare `logo` or `<logo>` has no `@` and
   is not a valid msg-id [S40301].
2. The part after `@` is a domain you control (the sending domain or
   a subdomain), so the id stays unique [judgment]; the grammar also
   allows a bracketed literal [S40301].
3. The HTML says `src="cid:name@domain"`: the same text, with the
   brackets removed and no spaces [S40300].
4. Characters not allowed in a URL are `%hh` escaped in the `cid:`
   reference and unescaped in the header (`%25` is `%`) [S40300].
5. Every image part has its own id, and the same id is never reused
   in another message or another part [S40300].
6. The part sits inside `multipart/related` with the HTML as the
   first part, and the image part has `Content-Disposition: inline`
   [judgment].
7. Have the client's operator send a seed to Gmail, Outlook and Apple
   Mail. An image that shows
   in one and as an attachment in another has a mismatched id.
   Done when all three show the image in place.

Worked case: Rimal Roastery's signature logo. Header
`Content-ID: <rimal-logo-2026@mail.rimal.example>`. HTML
`<img src="cid:rimal-logo-2026@mail.rimal.example" alt="Rimal">`.
A first draft had `Content-ID: <rimal-logo>` and `src="cid:<rimal-logo>"`:
no `@` (check 1) and brackets in the reference (check 3). Both
fixed, then all three seeds show the logo.

Trap: many ESPs host the image and rewrite it to a URL. Then there is
no `cid:`; the check does not apply. Say which route the platform
took before you fix an id.
