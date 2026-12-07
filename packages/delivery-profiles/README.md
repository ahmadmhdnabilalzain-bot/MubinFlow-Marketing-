# Delivery profiles

What each platform placement takes, as data, so a piece is made once
to the platform's own standard and the platform has no reason to
compress it again; and a checker that refuses a file off its profile.

## Why a package of its own

The contract holds records that cross ports; a profile is reference
data that changes whenever a platform changes a page, and it carries
the checker's rules. A package of its own can be re-read and
re-dated without touching the contract, and it depends only on the
contract's platform ids (and `ffprobe` and `ffmpeg` at run time).
Connectors, the studio and the finishing engine call it; it calls
none of them.

## Use

```ts
import { checkFile, getProfile } from "@payroll/marketing-delivery-profiles";

const answer = await checkFile(path, getProfile("instagram.reel")!, {
  now: "2026-12-07", // the day; today when left out
  maxAgeDays: 90,    // paid rows 90 and organic 180 when left out
});
// answer.ok, answer.differences (words), answer.advice,
// answer.notMeasured, answer.stale
```

- `differences`: a figure the platform published is broken. A
  connector must not upload.
- `advice`: the size or rate to deliver differs, or a figure the
  product chose (a bit rate, loudness) differs. Not a refusal.
- `notMeasured`: what the profile asks and the checker cannot read in
  a file (closed GOP, the safe zone, an untagged colour matrix).
- `stale`: the oldest page behind the row was read more than
  `maxAgeDays` ago. It does not change `ok`.

## A row

`id` is `platform.placement-kind`; `platform` and `placement` match
the contract's destination (`MarketingDestination`) where a
placement key exists. The figures are in the groups `pixels`,
`ratio`, `frameRate`, `bitRateKbps`, `video`, `audio`, `loudness`,
`lengthSeconds`, `fileBytes`, `pages`, `items`, `safeZone`, `cover`;
`keep` lists what an interface offers to keep quality; `encode` is
what a finishing engine exports with, made from the row by
`encodeFor`.

Every figure has a fact in `facts` (by its path, or its group):
`published` names the platform's page in `sources.ts` with its day;
`not-published` and `product` say the value used and its basis, with
a day; `third-party` names a page that is not the platform's. A
test fails when a figure has no fact, or a fact has no figure.

## Refreshing

Read the pages again, change the figures, change the day in
`sources.ts`, run the tests. `NOT_FOUND` lists what no page gave.
