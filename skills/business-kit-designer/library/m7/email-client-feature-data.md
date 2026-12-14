# Email client feature data: every client, each signature feature

Verified: 2026-12-14. Source: the Can I email data file
(`last_update_date` 2026-09-16 13:05 +0000), read today as JSON, every
cell below rebuilt from it today [S40000]; layout and styling features
(flex, grid, media queries, border radius, web fonts, position, gap,
background) are in [layout and styling data](
email-client-feature-data-css.md); padding, font-size, line-height,
text-decoration, mailto: links and the Gmail send-as API are in
[signature data](email-client-feature-data-signature.md).
Each feature below carries its own test date, the date of the last test
in the data, not the date of the file. The data is community
maintained and no mail client was run here: where a result decides a
promise to a client, test the client's own mail.

Use when: "will it work in <client>", a signature or template feature
must be checked, or a client lists mail apps this pack has not named
(Samsung, Yahoo, AOL, Thunderbird, ProtonMail, HEY, Fastmail, GMX and
the rest below). Not for: the build steps (see [email signature](
../../playbooks/make-the-email-signature.md)); dark-mode rules and the
right-to-left wrapper (see [support tables](
email-client-support-tables.md)); paste behaviour (see [email
signatures](email-signature-clients.md)).

Map: the key from "How to read"; the result for one feature from its
heading below, named as the data names it ("html-dir", "css-direction").

## How to read

Letters, as the data file spells them: `y` (Supported), `a` (the
data's "mitigated", shown by the site as "Partially supported"), `n`
(Not supported), `u` (Support unknown) [S40000]. A cell the data
marks with a note (`a #3`) is printed `a^3`; `^n` points to the note n
printed under the feature. Platforms, shortened: web desktop webmail;
mweb mobile webmail; app desktop app; ios; and Android; win Outlook for
Windows (a version range, e.g. 2013-2019); wmail Windows Mail; mac
macOS; com Outlook.com. Each line gives the latest result for each platform and
then, after "=>", the clients that share that result. The 22 client
families the data lists: Gmail, Outlook, Yahoo! Mail, Apple Mail, AOL,
Mozilla Thunderbird, Microsoft, Samsung Email, SFR, Orange, ProtonMail,
HEY, Mail.ru, Fastmail, LaPoste.net, T-online.de, Free.fr, GMX, WEB.DE,
1&1, RainLoop, WP.pl. "no data" means the data file holds no test for
that client and the feature: test it, do not assume [S40000].
Features not tabulated (css-background-color, html-svg and the rest of
the 308 in the data) are read from the data file by their
slug [S40000]; the older lines in [support tables](
email-client-support-tables.md) give Gmail, Outlook and Apple Mail.
Reading rule: for a client not named by the client's staff, build for
the weakest row of the feature, usually Outlook for Windows 2013 to
2019 [judgment].

## Results by feature

### html-table: <table> element, tested 2019-09-15
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003-2019:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
### html-img: <img> element, tested 2023-12-16
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2013-2021:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:u => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:u => SFR, Orange, ProtonMail
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net, Free.fr
- web:u => T-online.de, GMX, WEB.DE
- no data: Microsoft, 1&1, RainLoop, WP.pl
### html-dir: dir attribute, tested 2021-11-01
- web:y; ios:y; and:y; mweb:a^1 => Gmail
- win 2007:a^3^4 2010-2019:a^3; wmail:a^3; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, ProtonMail
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:a^2; ios:a^2; and:a^2 => Orange
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:n; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Buggy. The client applies an `rtl` direction to the entire email if it
    contains text in a `rtl` language.
  ^2 Partial. Removed from `<table>` and `<td>` elements.
  ^3 Buggy on anchor `<a>` tags.
  ^4 Buggy. LTR text in `[dir=rtl]` (and vice versa) is rendered with reversed
    word order.
### html-lang: lang attribute, tested 2020-10-25
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003-2016:u 2019:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:a^1; ios:a^1; and:a^1 => Yahoo! Mail
- mac:y; ios:y => Apple Mail
- web:a^1; ios:y; and:y => AOL
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, ProtonMail
- web:n; ios:y; and:y => Orange
- web:n => HEY
- web:y => Mail.ru, Fastmail, LaPoste.net
- web:n; ios:y; and:n => GMX, WEB.DE
- web:n; and:n => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Not supported on `<td>` elements.
### html-align: align attribute, tested 2021-11-10
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2007-2019:y; wmail:y; mac:a^3; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:a^1; ios:y; and:y => ProtonMail
- web:a^2 => HEY
- web:y => Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. `<img>` elements are wrapped in a `<span>` so `left` and `right`
    values have no effect.
  ^2 Partial. Not supported on `<img>` elements.
  ^3 Partial. `left` and `right` do not work on `<table>` elements. Use
    `float:left` or `float:right` styles instead.
### css-direction: direction, tested 2021-10-05
- web:y; ios:y; and:y; mweb:a^1 => Gmail
- win 2007-2019:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Buggy. The client applies an `rtl` direction to the entire email if it
    contains text in a `rtl` language.
### css-text-align: text-align, tested 2025-11-14
- web:y^4; ios:y; and:a^3^5; mweb:a^3^5 => Gmail
- win 2007-2019:a^1^3; wmail:a^1^3; mac:y; com:y^4; ios:y; and:a^3 => Outlook
- web:a^1^3; ios:a^1^3; and:a^1^3 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:a^3^5 => Samsung Email
- web:y; ios:y; and:y => SFR, ProtonMail
- web:a^1; ios:a^1; and:a^1 => Orange
- web:y => HEY, Fastmail, LaPoste.net
- web:y^4 => Mail.ru
- web:a^1^3; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Flow-relative values `start` and `end` are not supported.
  ^3 Partial. Doesn't support the `match-parent` value.
  ^4 Support of the `match-parent` value depends on browser support.
  ^5 Supports the vendor prefixed value `-webkit-match-parent`.
### css-max-width: max-width, tested 2019-08-02
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003:a^2 2007-2016:n 2019:a^1; wmail:a^1; mac:y; com:y; ios:y; and:y =>
    Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Only works on `<table>` elements.
  ^2 Partial. Doesn't work on `<table>` elements, as per CSS 2.1 specification.
### css-background-image: background-image, tested 2023-07-24
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2007-2019:n^5; wmail:n; mac:y; com:y; ios:y; and:y => Outlook
- web:a^3; ios:a^3; and:a^3 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, Orange, ProtonMail
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:n => T-online.de, Free.fr
- web:a^3; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, RainLoop, WP.pl
  ^3 Partial. Does not support multiple values. The comma between two values is
    removed.
  ^5 Background images can be used in VML. See backgrounds.cm and VML
    documentation.
### css-at-media-prefers-color-scheme: @media (prefers-color-scheme), tested
    2023-03-08
- web:n; ios:n; and:n; mweb:n => Gmail
- win 2003-2019:n; wmail:n; mac:y^3; com:y^3; ios:y^3; and:y^3 => Outlook
- web:n^6; ios:n; and:n => Yahoo! Mail
- mac:y; ios:y => Apple Mail
- web:n^1; ios:n^1; and:n^1 => AOL
- mac:n => Mozilla Thunderbird
- and:y => Samsung Email
- web:n; ios:n; and:n => SFR, ProtonMail
- web:y; ios:y; and:y => Orange
- web:n^5 => HEY
- web:n => Mail.ru, LaPoste.net, T-online.de
- web:y^4 => Fastmail
- web:y => Free.fr
- web:n; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, RainLoop, WP.pl
  ^1 Not supported. `@media (prefers-color-scheme)` is transformed into `@media
    ( _filtered_a )`.
  ^3 Additional custom `data` attributes (`data-ogsc`, `data-ogac`, `data-ogsb`,
    `data-ogab`) are added when viewing an email in dark mode. See this article
    for examples.
  ^4 `@media (prefers-color-scheme:dark)` is transformed into `@media all` at
    run time if it applies.
  ^5 Not supported. `@media (prefers-color-scheme:dark)` is transformed into
    `@media (false)`
  ^6 Not supported. `@media (prefers-color-scheme:dark)` is transformed into
    `@media ()`
### css-color-scheme: color-scheme CSS property, tested 2023-09-18
- web:n; ios:n; and:n; mweb:n => Gmail
- win 2003-2013:u 2016-2019:n; wmail:u; mac:n; com:n; ios:n; and:n => Outlook
- web:n; ios:n; and:n => Yahoo! Mail, AOL
- mac:y^1; ios:y^1 => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:a^2; ios:n; and:y => SFR
- web:u; ios:u; and:u => Orange
- web:y; ios:n; and:n => ProtonMail
- web:n => HEY, Mail.ru, Fastmail, T-online.de
- web:u => LaPoste.net, Free.fr
- web:n; ios:u; and:u => GMX, WEB.DE
- web:u; and:u => 1&1
- no data: Microsoft, RainLoop, WP.pl
  ^1 Works only the html/root element
  ^2 Buggy. The property is supported but does not work due to a prefix added by
    the webmail on the rule selector.
### html-meta-color-scheme: color-scheme meta tag, tested 2026-09-16
- web:n; ios:a^1; and:a^1; mweb:n => Gmail
- win 2003-2013:u 2016-2019:n; wmail:n; mac:n; com:n; ios:n; and:n => Outlook
- web:n; ios:n; and:n => Yahoo! Mail, AOL, SFR, ProtonMail
- mac:y; ios:n => Apple Mail
- mac:y => Mozilla Thunderbird
- and:n => Samsung Email
- web:u; ios:u; and:u => Orange
- web:n => HEY, Mail.ru, Fastmail
- web:u => LaPoste.net
- web:n; ios:u; and:u => GMX, WEB.DE
- web:u; and:u => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial support. Only the value `light only` is supported (see Google
    IssueTracker.
### image-base64: Base 64 image format, tested 2020-02-06
- web:n; ios:n; and:n; mweb:n => Gmail
- win 2007-2016:n 2019:a^1; wmail:n; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, Orange, ProtonMail
- mac:y; ios:y => Apple Mail
- win:y; mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:n^2; ios:y; and:y => SFR
- web:n => HEY
- web:y => Mail.ru, Fastmail
- web:n^2 => LaPoste.net
- web:a^3; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial: Does not render Base 64 gif format.
  ^2 Not supported. The `src` is turned into a `nosrc` attribute.
  ^3 Partial: Only supports Base 64 png format.
### image-png: PNG image format, tested 2020-02-06
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003-2019:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- win:y; mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
### image-gif: GIF image format, tested 2020-02-06
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2007-2016:a^1 2019:a^1^2; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- win:y; mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial: Does not support animated gif images.
  ^2 Partial: With an Office 365 account, it plays the animation 3 times then
    stops and shows a play button to reactivate the animation.
### image-svg: SVG image format, tested 2026-09-16
- web:a^2; ios:a^2; and:a^2; mweb:a^2 => Gmail
- win 2007-2016:n 2019:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- win:y; mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Fastmail, LaPoste.net
- web:n => Mail.ru
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^2 Partially supported. The image is rendered but rasterized in PNG.
