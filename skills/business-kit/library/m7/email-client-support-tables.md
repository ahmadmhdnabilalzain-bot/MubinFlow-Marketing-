# Email client support tables, dark mode and the right-to-left wrapper

Verified: 2026-12-14 (the Can I email data file, dated 2026-09-16,
read today as JSON with each feature's test date, version history and
notes; no mail client was run here). The data is community
maintained, so it is a source of tier S: where a result decides a
promise to a client, test the client's own mail.

Every client and every feature, with test dates, is in
[email client feature data](email-client-feature-data.md); it governs
where a line below differs [S40000].

Use when: a bilingual signature or mail template must work in Gmail,
Outlook, Apple Mail, Samsung Email and Yahoo; an Arabic block flips or
misaligns; a logo vanishes in dark mode; or the client asks "will it
work in Outlook". Not for: the build steps (see [email signature](
../../playbooks/make-the-email-signature.md)); the paste behaviour of
each client (see [email signatures](email-signature-clients.md)).

Map: the key from "How to read"; the table from "Support by feature";
dark mode from "Dark mode"; the markup from "The right-to-left
wrapper"; the choice from "Choose".

## How to read

Letters: y supported, a partial, n not supported, u unknown [S34408].
Clients and platforms in the data: Gmail (webmail, iOS, Android,
mobile web), Outlook (Windows desktop, Windows Mail, macOS, Outlook.com,
iOS, Android), Apple Mail (macOS, iOS), Samsung Email, Yahoo [S34408].
"Outlook Windows" below is the desktop program in versions 2013 to
2021, which draws mail with Word's engine [S10652]; it is the weakest
client and the one to build for first.

## Support by feature

Each line gives the result for Gmail, Outlook Windows, other Outlook,
Apple Mail, Samsung, Yahoo, in that order, newest data [S34408].
- `<table>` element: y in all six. Build the layout from tables.
- `<img>`: y in all six.
Each feature has its own test date in the data file; where the line
below says "from", the result changed at that version or month
[S38304].
- `dir` attribute: Gmail y (a on mobile web: it applies right to left
  to the whole message if the message holds Arabic text); Outlook
  Windows a (buggy on `<a>` links); other Outlook y; Apple Mail y
  (macOS 14, iOS 15); Samsung y; Yahoo y.
- CSS `direction`: y in all six; Gmail mobile web has the same whole
  message flip as above.
- CSS `text-align` (tested 2025-11-14): Outlook Windows, Windows Mail
  and Yahoo a: the flow-relative values `start` and `end` are not
  supported, and `match-parent` is not. Outlook Android (from build
  5.2543.1), Gmail Android and mobile web, and Samsung a: `match-parent`
  is not supported [S38304]. Write `left` or `right`, never `start`.
- `max-width`: Outlook Windows 2013 and 2016 n; 2019 a (tables only);
  others y. Write a fixed `width` on the table.
- `background-image`: Outlook Windows n (only through VML); Gmail
  desktop: Gmail stripped the whole style when `url()` was present in
  July 2023 and the data shows y again from August 2023; Yahoo a (a
  comma between two values is removed). A signature needs none
  [S38304].
- Base64 images: Gmail n; Outlook Windows n or a (no gif); Outlook.com
  y; Apple Mail y; Yahoo y. Host the logo at an address the client
  owns, never inline.
- SVG image (`<img src=x.svg>`, tested 2026-09-16): Gmail a on all
  four platforms from September 2026: the image is rendered but
  rasterised to PNG (before that: n on desktop and mobile web, a on iOS
  and Android for non-Google accounts only); Outlook Windows 2007 to
  2016 n, 2019 y; Outlook iOS n until 2023-01 then y; Apple Mail y;
  Samsung y. Inline `<svg>` markup: n in Gmail and in every Outlook
  client. Ship the logo as PNG [S38304].
- `@media (prefers-color-scheme)`: Gmail n; Outlook Windows n and
  Windows Mail n; Outlook macOS y, Outlook.com y, Outlook iOS y,
  Outlook Android y from 2023; Apple Mail y (macOS 12.4, iOS 13);
  Samsung y from 6.1; Yahoo n.
- CSS `color-scheme`: Apple Mail y (macOS 16.0, iOS 16.1; the root
  element only); Samsung y from 6.1; Gmail, Outlook and Yahoo n. Meta
  `color-scheme`: Apple Mail macOS y, iOS n; Gmail iOS and Android a
  (only the value `light only`); Samsung n; Outlook n [S38304].
- `lang` attribute: y in Gmail, Outlook, Apple Mail and Samsung; Yahoo
  a (not supported on `<td>`) [S38304].

## Dark mode

The facts above leave three kinds of client [S34408]:
1. Clients that read the media query: Apple Mail, Outlook on macOS,
   iOS, Android and the web, Samsung. In dark mode, Outlook adds the
   attributes `data-ogsc`, `data-ogac`, `data-ogsb` and `data-ogab`,
   which a rule can match to override its recolouring [S34408].
2. Clients that ignore it: Gmail, Outlook Windows, Yahoo. These may
   recolour on their own; no source read today says how, so test
   [unverified].
3. Clients not yet known: ask which the client's staff use.
Dated results for the media query `prefers-color-scheme` [S38304]:
Apple Mail macOS y from 12.4 and iOS from 13.0; Samsung Email y from
6.1; Outlook macOS y, Outlook.com y from 2019-07, Outlook iOS y; Outlook
Android n until 2022-12 and y from 2023-03; Outlook Windows n in 2007 to
2019 and in Windows Mail; Gmail n on all four platforms; Yahoo n.
Rules:
1. Never depend on the media query alone: three of the main clients
   ignore it.
2. Logo: a PNG that holds on both grounds: a solid plate in the brand
   colour, or a light keyline around dark artwork [judgment]. A
   transparent logo with dark text vanishes on a dark ground.
3. Where you also swap a dark-mode logo for the clients that read the
   query: two images, the dark one hidden by default and shown in the
   query; the other clients keep the light one [judgment].
4. Text colour: set both `color` and a background on the cell, so the
   pair travels together; never dark text with no background.
5. Test: render light and dark in code. The client checks Gmail,
   Outlook (desktop and web) and Apple Mail and sends a screenshot each;
   else write "not checked in <app>". Done when the logo and contact
   lines read in every render and screenshot.
Worked case (invented): a Sharjah clinic's logo is a transparent PNG with
navy lettering. Staff use Outlook Windows and Gmail: both ignore the
media query, so a swapped white logo never shows. Fix: one PNG with a
white keyline round the lettering and a solid white plate behind the
mark; no second image. Apple Mail users in dark mode see the same file.

## The right-to-left wrapper

Arabic block in its own table, with direction as an attribute and as
inline CSS, because styles can be dropped on paste (see the Arabic
section of the signature file). The English block gets `dir="ltr"` so
Gmail mobile web does not flip it. Keep each Latin run and each number
in its own span:

    <table role="presentation" dir="rtl" align="right" width="520"
      lang="ar" style="direction:rtl;text-align:right;width:520px">
     <tr><td dir="rtl" align="right"
      style="direction:rtl;text-align:right;font-family:Tahoma,Arial">
      <span dir="rtl">الاسم والمسمى</span><br>
      <span dir="ltr" style="direction:ltr">+971 4 000 0000</span>
     </td></tr>
    </table>

Notes: set `dir` on a `<span>` inside the link, not on the `<a>` itself,
because Outlook Windows is buggy on links [S34408]; align with `right`,
not `end` [S34408]; no background image, no `max-width`. A signature
with both scripts is two tables, one per direction, stacked; the English
table is `dir="ltr" align="left"`.

## Choose

- Table, inline styles, PNG logo, `dir` on tables and cells: any
  signature. Misfit: none; it is the baseline.
- A swapped dark logo through the media query: a client whose staff are
  on Apple Mail and Outlook web. Misfit: a Gmail or Outlook Windows
  fleet; the swap does nothing there.
- One PNG with a plate: a mixed fleet. Misfit: a brand that forbids a
  plate; supply a keyline version.
- Hosted images blocked by the client's policy: a text-only version.
  Misfit: a brand whose mark must show in every mail.

## Quality gate

Table layout; fixed width; PNG logo that holds on both grounds; `dir`
on the Arabic table, its cells and each Latin run; English block
`ltr`; no `start` or `end`; renders in both modes and the client's
screenshots or "not checked"; the data date written on the sheet.
