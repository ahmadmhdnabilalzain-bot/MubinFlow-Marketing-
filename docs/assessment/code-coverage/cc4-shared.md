# Code coverage, unit CC4: shared packs

Keys as in `cc4.md` (P = `packages/`, file names omit `.ts`). The
`costing-analyst` pack is not on this branch (it is built on
`claude/costing-analyst`); it is not assessed here. Its code (price =
five times API cost) is in `cc4.md` under managing-director.

## compliance

|Capability|Status|File or gap|
|---|---|---|
|Never-automatic flags on an action|in|E/flags, flags-routes; ET/flags|
|Regulated-sector table, licence read|in|E/regulated, S/intake-table|
|Regulated advert held for a person|in|E/flags (regulated-advert); ST/flagger|
|Words from outside classified|in|S/flagger-classifier; ST/flagger-text|
|Spend and audience gates|in|E/flags, E/spend; ET/spend|
|Pre-flight check on every item|part|seven flag rules only; topic gates text|
|Claims register, comparative claims|part|C/promises: agency's own only|
|Consent to message (opt-in)|part|C/product-people; the People port is off|
|AI content label, disclosure record|part|C/art-disclosure-record; no check|
|Faces, minors, private data in media|part|viewer questions; no consent record|
|Permit chain, creator permit expiry|text|no permit record or expiry check|
|Licence record: stock, music, fonts|text|no rights record per asset|
|Platform ad-policy check|part|P/delivery-profiles: formats only|
|Stop rules end an item|part|flags hold an action; text rules do not|
|Change-watch next-check dates|text|no dated list read by code|
|Cookies, accessibility|text|web checks; none|
|Outdoor and site permits|text|none|

Counts: in 5, part 7, text 5.

## external

|Capability|Status|File or gap|
|---|---|---|
|Pinned third-party skills, hashes|in|tools/check-external-skills.mjs|
|Deny patterns in vendored files|in|org/external-deny.json, same checker|
|Load packs into an agent's run|in|P/runner/src/packs; tools/build-agents|
|What the skills render|part|CC1: motion and sound packages|

Counts: in 3, part 1, text 0. No client deliverable depends on it
alone; the rendering is assessed in CC1.

## uae-market

|Capability|Status|File or gap|
|---|---|---|
|Fixed and moving calendar as data|text|no dated table; only a read-again date|
|Working week, Ramadan hours|text|plan fields only; no data|
|VAT at five per cent, rounding|in|P/signup/src/money (basis points)|
|Invoice number, no duplicates|in|C/product-invoice-number; S/billing-invoice|
|Gulf time for post hours|in|E/figures-hour; ET/figures|
|City and place names, Arabic forms|part|P/field-library/src/cities|
|Arabic, English language choice|part|E/arabic*; the choice per piece is text|
|Phone number forms|text|fields only; no validator|
|Platform and audience figures|text|static facts; no table read by code|
|Tone and imagery rules|text|judgement; the viewer asks a few|

Counts: in 3, part 2, text 5.

## gcc-markets

|Capability|Status|File or gap|
|---|---|---|
|Saudi creator licence check before a paid post|text|no licence record or check|
|Saudi calendar, National Day, school terms|text|no dated table|
|Etimad tender watch|text|no source read|
|Saudi against Gulf Arabic|text|the Arabic check has no dialect lexicon|
|Per-country sheets|text|static; no market setting|
|Currency and VAT of other markets|text|AED and UAE VAT only|

Counts: in 0, part 0, text 6. Nothing here is built.

## industry-playbooks

|Capability|Status|File or gap|
|---|---|---|
|Sector map with Arabic names|in|P/field-library/src/map/kinds; library test|
|Regulated-sector flag by sector|in|E/regulated; ET/regulated|
|Pick a playbook for a client|part|sector stored; no playbook chosen|
|Sector benchmarks (CPL, CTR ranges)|text|static; no table read by code|
|Funnel KPIs and seasonality by sector|text|static|
|Lead platforms and CRM routing|text|no portal or booking connector|
|Sector first-90-days plan|text|judgement; text|

Counts: in 2, part 1, text 4.
