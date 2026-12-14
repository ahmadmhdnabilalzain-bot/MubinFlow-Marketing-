# UAE phone numbers: formats and validation

Verified: 2026-12-14

Read when building a lead form, an SMS or WhatsApp list, a CRM import
or an ad-platform customer file that holds UAE numbers.

## Facts

- UAE numbers are 8 or 9 digits after the country code +971 [S92].
  The 2006 national numbering plan lists area codes 2 (Abu Dhabi), 3
  (Al Ain), 4 (Dubai), 6, 7 and 9, and mobile numbers in the 05X range
  [S92]. The plan was written before later ranges were released and was
  not re-read against a current regulator table [unverified].
- Mobile numbers are dialled in full, with the leading 0, inside the
  country; callers from abroad drop the 0 [S92].
- A mobile number therefore appears as 05X XXX XXXX, +971 5X XXX XXXX,
  or 00971 5X XXX XXXX. All three are the same line.
- The first digits did tell the original operator in 2006: 50 was
  Etisalat's and 55 was du's allocation [S92]. Number portability and
  newer ranges mean the prefix no longer proves the carrier today
  [unverified]. Never segment, price or message on the prefix.

## Read today (2026-12-14): portability makes the prefix useless

- TDRA launched mobile number portability in 2013; more than 2
  million numbers have been ported, and fixed (2021) and 800
  toll-free portability followed [S14204]. The condition TDRA states
  is that bills are paid and the line is not disconnected [S14204].
- A press guide lists the portable mobile prefixes as 050, 052, 054,
  055, 056 and 058 and says porting usually takes one to two working
  days [S14205]. The guide is a news source (tier S); the TDRA
  numbering-plan page itself could not be opened today.
- Carrier-to-prefix lists on number-tool sites disagree with each
  other; treat them as unreliable [judgment].
- Consequence: a prefix says who first held the number, not who serves
  it now. Never route a message, price a bulk send or claim "du
  customers" from the prefix.

## Failure modes

- A list cleaned with a regex that allows only 05X: drops landlines
  (2, 3, 4, 6, 7, 9 area codes) and new ranges.
- Numbers pasted from spreadsheets lose the leading 0 or become
  scientific notation (9.71E+11): import the column as text.
- Two records for one person: 0501234567 and +971501234567; match
  on E.164 before de-duplication.
- Arabic-Indic digits typed on a phone keyboard: normalise digits
  before validation (see [digits and bidi](digits-and-bidi.md)).

## Rules [judgment]

1. Store every number in E.164 form, `+9715XXXXXXXX`, plus the
   original string and the country field. Done when an import of the
   three spellings above yields one record.
2. Validate with a maintained phone library, not a hand-written
   pattern; allow 8-digit landlines as well as 9-digit mobiles.
3. Do not infer nationality, language or religion from a number prefix
   or the name; collect language preference on the form instead.
4. A WhatsApp or SMS list needs the consent trail and sender rules in
   the compliance pack, and a screen against the Do Not Call Registry
   where the message is a call. See the electronic-marketing file there.
5. When matching a customer file for ad platforms, send the E.164 form,
   hashed as the platform requires, and remove numbers without consent.

## Choosing

- Validation: a maintained library (libphonenumber port) when the
  list will be messaged or matched; a length check only for a quick
  form where a wrong number costs nothing. Library rules lag new
  ranges, so accept anything it marks "possible" but flag it
  rather than rejecting it.
- Carrier lookup: needed only for deliverability debugging; use the
  messaging vendor's lookup, not the prefix.
- Display: "+971 50 123 4567" on the web (tap to call with the
  `tel:+971501234567` link); the local "050 123 4567" on print
  aimed at residents.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
