# Example: store listing for Rasid (invented fintech app)

Advice only: not a service we sell (app-store listings).

Verified: 2026-12-14

Rasid is an invented UAE bill-splitting app. Every figure here is made
up for the example. Method: [app store copy](app-store-copy.md).

## Brief

Launch before Ramadan. Reader: a salaried tenant who wants to split a
large bill into smaller payments. The adviser has approved the line
"no hidden fees" only with the fee table beside it, so the promotional
text carries "see every cost before you confirm" instead.

## Fields (Apple)

Read on App Store Connect 14 December 2026 [S9700]: promotional text up
to 170 characters; keywords up to 100 bytes, each over two characters,
and the app name and company name are already searchable, so do not
repeat them; other apps' names are not allowed.

- Promotional text (170 max): "Split Ramadan bills into four payments.
  See every cost before you confirm. Pay in two taps." (91
  characters)
- Keywords (100 bytes max), first draft:
  `instalments,bills,split,budget,rasid,pay`

## What the script said

Run on 2026-12-14 with the app name "Rasid Wallet":

    $ scripts/store-copy-check.mjs apple fields.json "Rasid Wallet"
    keyword repeats the app name: "rasid"
    exit 1

The name is already searchable, so the keyword wastes bytes and the
store tells developers not to repeat it [S9700]. Fixed list:
`instalments,bills,split,budget,pay` (34 bytes) and the checker then
passes with room for Arabic keywords, which cost more bytes each.

## Fields (Google Play)

Read on Play Console Help 14 December 2026 [S17519]: name 30, short
description 80, full description 4,000 characters, counted the same for
full-width and half-width; repeated or irrelevant keywords in these
fields risk suspension, so no stuffing.

- Name (30 max): "Rasid: Bills and Instalments" (28 characters)
- Short description (80 max): "Split any bill into 2 to 4 payments.
  See every cost before you confirm." (71 characters)

    $ scripts/store-copy-check.mjs play fields.json
    OK

## Why not the first draft

The first promotional text said "No hidden fees". The claim is not
allowed without the fee table beside it, which the field cannot hold, so
it was moved to the description where the table sits. Why not
"Best bill app in the UAE": no source.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
