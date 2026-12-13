# UAE phone numbers: formats and validation

Verified: 2026-12-10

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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
