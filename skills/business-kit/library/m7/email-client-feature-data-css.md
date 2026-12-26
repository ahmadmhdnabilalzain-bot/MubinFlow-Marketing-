# Email client layout and styling data: flex, grid, media, fonts

Verified: 2026-12-14. Source: the Can I email data file
(`last_update_date` 2026-09-16 13:05 +0000), read today as JSON; every
cell below rebuilt from it today [S40000][S40602]. Each feature carries the
date of its last test in the data. The data is community maintained and
no mail client was run here: test the client's own mail before a
promise rests on a result.

Use when: a template or signature uses `display:flex`, `display:grid`,
`@media`, `@font-face`, `border-radius`, `position`, `gap` or a
background image, and you must know which clients keep it. Not for: the
key to the letters and the shorthand (see [feature data](
email-client-feature-data.md), "How to read"), or dark-mode rules (see
[support tables](email-client-support-tables.md)).

Map: one heading per feature, named as the data names it: css-display-
flex, css-display-grid, css-at-media, css-at-media-prefers-color-scheme,
css-at-font-face, css-border-radius, css-position, css-gap,
css-background (css-background-image is in [feature data](
email-client-feature-data.md)).

Reading summary (judgment, from the lines below): Outlook for Windows
2007 to 2019 does not support flex, grid or `gap`, and Gmail on the
web does not support `position`; build the layout in `<table>` and
treat each of these as an enhancement.

## Results by feature

### css-display-flex: display:flex, tested 2021-11-02
- web:y; ios:a^1; and:a^1; mweb:y => Gmail
- win 2007-2019:n; wmail:n; mac:y; com:y; ios:y; and:y => Outlook
- web:y^2; ios:y^2; and:y^2 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, ProtonMail
- web:n; ios:n; and:n => Orange
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:n; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Not supported with non Google accounts.
  ^2 `display:inline-flex` is not supported.
### css-display-grid: display:grid, tested 2019-02-28
- web:y; ios:a^1; and:a^1; mweb:y => Gmail
- win 2007-2019:n; wmail:n; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, ProtonMail
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:n; ios:n; and:n => Orange
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:n; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Not supported with non Google accounts.
### css-at-media: @media, tested 2023-12-13
- web:a^7; ios:a^6^7; and:a^6^7; mweb:n => Gmail
- win 2003:a^1 2007-2019:n; wmail:n; mac:a^1^10; com:a^1^10; ios:a^1; and:a^1 =>
    Outlook
- web:a^2; ios:a^2; and:a^2 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:n => Mozilla Thunderbird
- and:a^9 => Samsung Email
- web:n; ios:n; and:n => SFR
- web:y; ios:y; and:y => Orange
- web:a^8; ios:a^8; and:y => ProtonMail
- web:y => HEY, Fastmail
- web:a^1^7 => Mail.ru
- web:n => LaPoste.net
- web:y^1; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Does not support nested media queries.
  ^2 Partial. Only supports `screen`, `min-width`, `max-width`, `min-height` and
    `max-height` based media queries.
  ^6 Partial. Not supported with non Google accounts.
  ^7 Partial. Does not support height based media queries.
  ^8 Partial. Does not support landscape media query.
  ^9 Partial. Not supported with Hotmail/Outlook accounts.
  ^10 Partial. Nested media queries are removed.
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
### css-at-font-face: @font-face, tested 2023-12-19
- web:n^6; ios:n; and:n; mweb:n => Gmail
- win 2003:a^3 2007-2016:a^4^5 2019:a^4; wmail:n; mac:n; com:n; ios:n; and:n =>
    Outlook
- web:n; ios:n; and:n => Yahoo! Mail, AOL, SFR, Orange
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y^8 => Samsung Email
- web:n; ios:n; and:y => ProtonMail
- web:y => HEY
- web:n => Mail.ru, Fastmail, LaPoste.net
- web:n; ios:y; and:n => GMX, WEB.DE
- web:y; and:n => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^3 Buggy. Support depends on the version of IE installed.
  ^4 Partial. The declaration is supported but distant fonts are ignored.
  ^5 Buggy. Elements using a font declared with `@font-face` ignore the font
    stack and fall back to Times New Roman. Use `mso-generic-font-family` and
    `mso-font-alt` to control the fallback.
  ^6 Not supported. Roboto and Google Sans can be used, but only because they're
    embedded with the webmail's own styles.
  ^8 Not supported when using a Microsoft email address; outlook, live, hotmail,
    etc.
### css-border-radius: border-radius, tested 2021-03-09
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003-2019:n^1; wmail:n^1; mac:y; com:y; ios:y; and:y => Outlook
- web:a^2; ios:a^2; and:a^2 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, ProtonMail
- web:n; ios:n; and:n => Orange
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:n; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Round corners can be used in VML with the `RoundRect` element. See
    buttons.cm and VML documentation.
  ^2 Partial support. Shorthand for setting elliptical borders with the slash
    `/` notation is not supported e.g. `border-radius: 27% 73% 70% 30% / 30% 34%
    66% 70%;`.
### css-position: position, tested 2021-05-16
- web:n; ios:n; and:n; mweb:n => Gmail
- win 2007-2019:n; wmail:n; mac:a^2; com:a^2; ios:n; and:a^2 => Outlook
- web:a^3; ios:a^3; and:a^3 => Yahoo! Mail, AOL
- mac:a^1; ios:a^1 => Apple Mail
- mac:y => Mozilla Thunderbird
- and:a^1 => Samsung Email
- web:a^4; ios:a^4; and:a^4 => SFR
- web:a^1; ios:a^1; and:a^1 => Orange
- web:y; ios:y; and:y => ProtonMail
- web:a^4 => HEY, LaPoste.net
- web:n => Mail.ru
- web:a^1^6 => Fastmail
- web:y^2; ios:y; and:y^5 => GMX, WEB.DE
- web:y; and:y^5 => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Supports `relative`, `absolute` but not `sticky` and `fixed`.
  ^2 Partial. Supports `sticky` but not `relative`, `absolute` and `fixed`.
  ^3 Partial. Supports `relative` but not  `absolute`, `sticky` and `fixed`.
  ^4 Partial. Supports `relative` and `sticky` but not `absolute` and `fixed`.
  ^5 Buggy. `fixed` elements scroll with page.
  ^6 Buggy. `fixed` is replaced by `absolute`.
### css-gap: gap, column-gap, row-gap, tested 2022-12-28
- web:a^1; ios:a^1; and:a^1; mweb:n => Gmail
- win 2007-2019:n; wmail:n; mac:a^1; com:a^1; ios:a^1; and:a^1 => Outlook
- web:n; ios:n; and:n => Yahoo! Mail, AOL, Orange
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, ProtonMail
- web:y => HEY, Mail.ru, LaPoste.net, T-online.de, Free.fr
- web:a^2 => Fastmail
- web:n => GMX
- no data: Microsoft, WEB.DE, 1&1, RainLoop, WP.pl
  ^1 Partial. Supports column-gap for flexbox.
  ^2 Partial. Supports gap and column-gap for flexbox. Supports gap for
    multi-column layout (i.e. in conjunction with CSS column-count property)
### css-background: background, tested 2023-07-24
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2007-2019:a^3; wmail:a^3; mac:y; com:y; ios:y; and:y => Outlook
- web:a^1^2; ios:a^1^2; and:a^1^2 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, ProtonMail
- web:a^6; ios:a^6; and:a^6 => Orange
- web:y => HEY, Fastmail, LaPoste.net
- web:y^5 => Mail.ru
- web:a^1^5^6; ios:y; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Does not support multiple values. The comma between two values is
    removed.
  ^2 Partial. Does not support the `/ value` shorthand for `background-size`.
    But it can be used in the `background-size` property instead.
  ^3 Partial. Only `background-color` values are supported.
  ^5 Partial. Does not support multiple values. The entire property is removed
    if so.
  ^6 Partial. Does not support the `/ value` shorthand for `background-size`.
