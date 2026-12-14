# Email client data: signature text, spacing and links; Gmail send-as API

Verified: 2026-12-14. Source: the Can I email data file
(`last_update_date` 2026-09-16 13:05 +0000), read today as JSON; every
cell below rebuilt from it today [S40000]. Each feature carries the date
of its last test in the data. The data is community maintained and no
mail client was run here: test the client's own mail before a promise
rests on a result. Keys, letters and notes read as in [all clients](
email-client-feature-data.md), "How to read".

Use when: a signature sets padding, font size, line height, underline or
a `mailto:` link and you must know which clients keep it; or a client
asks to set signatures through Gmail. Not for: the build steps (see
[email signature](../../playbooks/make-the-email-signature.md)).

## Results by feature

### css-padding: padding, tested 2019-07-25
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003:y 2007-2019:a^1^2; wmail:a^1^2; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, Orange, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Only supported on table cells.
  ^2 Buggy. Vertical padding will be the same for all cells of a same row,
    adopting the biggest value.
### css-font-size: font-size, tested 2024-02-28
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2013-2021:a^1; wmail:a^2; mac:y; com:y; ios:y; and:y => Outlook
- web:a^1; ios:a^1; and:a^1 => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:a^2 => Samsung Email
- web:u; ios:u; and:u => SFR, Orange
- web:y; ios:y; and:y => ProtonMail
- web:u => HEY, Fastmail, LaPoste.net
- web:y => Mail.ru
- web:a^1; ios:u; and:u => GMX, WEB.DE
- web:u; and:u => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial support. `rem` values are not supported.
  ^2 Partial support. `relative` and `percentage` size values not supported.
### css-line-height: line-height, tested 2021-10-02
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2007-2019:a^1; wmail:a^1; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL, SFR, ProtonMail, GMX, WEB.DE
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:a^2; and:a^2 => Orange
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Buggy. `em` and `px` units behave weirdly. Use
    `mso-line-height-rule:exactly`.
  ^2 Partial. `normal` value is not supported.
### css-text-decoration: text-decoration, tested 2019-02-28
- web:y; ios:a^1; and:a^1; mweb:y => Gmail
- win 2007-2019:a^2^3; wmail:a^2^3; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:y => Yahoo! Mail, AOL
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:n; and:y => SFR, Orange, ProtonMail
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:a^4; ios:a^5; and:y => GMX, WEB.DE
- web:y; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. Not supported with non Google accounts.
  ^2 Partial. Not supported with multiple values.
  ^3 Partial. `overline` is not supported.
  ^4 Partial. Only supports the line property, not style, color or thickness.
  ^5 Partial. Only supports style, color or thickness when written with long
    hand selectors.
### html-mailto-links: mailto: links, tested 2021-05-20
- web:y; ios:y; and:y; mweb:y => Gmail
- win 2003-2016:u 2019:y; wmail:y; mac:y; com:y; ios:y; and:y => Outlook
- web:y; ios:y; and:a^3 => Yahoo! Mail, AOL, ProtonMail
- mac:y; ios:y => Apple Mail
- mac:y => Mozilla Thunderbird
- and:y => Samsung Email
- web:y; ios:y; and:y => SFR, GMX, WEB.DE
- web:a^1; ios:n^2; and:a^3 => Orange
- web:y => HEY, Mail.ru, Fastmail, LaPoste.net
- web:a^1; and:y => 1&1
- no data: Microsoft, T-online.de, Free.fr, RainLoop, WP.pl
  ^1 Partial. `cc` and `bcc` are not supported.
  ^2 Not supported. The link opens a contact card inside the app.
  ^3 Partial. `bcc` is not supported.

## Gmail API: send-as aliases and signatures

Read 2026-12-14 from Google's own reference [S40607][S40608]. The
resource is `users.settings.sendAs`. Its description reads: "Settings
associated with a send-as alias, which can be either the primary login
address associated with the account or a custom "from" address." The
`signature` field reads: "An optional HTML signature that is included in
messages composed with this alias in the Gmail web UI. This signature is
added to new emails only." [S40607]

Google's guide opens: "This document explains how to configure send-as
aliases and email signatures in the Gmail API." An alias that needs
verification comes back with a `VerificationStatus` of `pending`
[S40608].

Methods, with Google's one-line text [S40607]:
- `users.settings.sendAs.create`: "Creates a custom "from" send-as alias."
- `users.settings.sendAs.delete`: "Deletes the specified send-as alias."
- `users.settings.sendAs.get`: "Gets the specified send-as alias."
- `users.settings.sendAs.list`: "Lists the send-as aliases for the
  specified account."
- `users.settings.sendAs.patch`: "Patch the specified send-as alias."
- `users.settings.sendAs.update`: "Updates a send-as alias."
- `users.settings.sendAs.verify`: "Sends a verification email to the
  specified send-as alias address."

Signature rule: for create and update, "If a signature is provided,
Gmail will sanitize the HTML before saving it with the alias." [S40607]
Update is `PUT https://gmail.googleapis.com/gmail/v1/users/{userId}/
settings/sendAs/{sendAsEmail}`, scope
`https://www.googleapis.com/auth/gmail.settings.basic` [S40607]. Verify
needs `gmail.settings.sharing`, and the alias status must be `pending`
[S40607]. Setting a signature on a client's account needs the client's
own consent and access; the owner decides before anything is sent
[judgment].
