# vCard registry: which property, parameter and value to use

Verified: 2026-12-14 (IANA registry, last updated 2026-01-13, RFC 6350
and RFC 9554 read today; no phone was run here).

Use when: a card, signature or QR carries a vCard and you must pick
the property for a role, a second language, a building address or a
sort key; or a reader drops a line. Not for: folding, QR sizing and the
scan test (see [vCard and QR](../../playbooks/make-the-vcard-and-qr.md)).

Map: component counts from "Component counts"; the registry from "The
registry"; what to write from "Choose by
need"; what to leave out from "Leave out"; traps from "Traps".

## Component counts

`N` is a structured value: components are separated by `;`, and several
values inside one component by `,` [S2]. Count the semicolons:
- RFC 6350 (old): 5 components, 4 semicolons. In order: family names;
  given names; additional names; honorific prefixes; honorific
  suffixes. ABNF `N-value = list-component 4(";" list-component)`
  [S2, section 6.2.2]. Superseded for `N` by RFC 9554 below.
- RFC 9554 section 2.2 (current; IANA's registry row for `N` reads
  "RFC 6350, Section 6.2.2; RFC 9554, Section 2.2" [S40600]): 7
  components, 6 semicolons. The first five are
  unchanged, then secondary surname, then generation (for example "II",
  "Jr."). ABNF `N-value = list-component 6(";" list-component)`
  [S34401].
- `ADR` under RFC 9554: 18 components, 17 semicolons: post office box;
  extended address; street; locality; region; postal code; country; then
  room; apartment; floor; street number; street name; building; block;
  subdistrict; district; landmark; direction [S34401].
- `SORT-AS`: comma-separated, as many elements or fewer than the
  property has components, case-sensitive; element n sorts component n
  [S2, section 5.9]; RFC 9554 says its new components apply to it too
  [S34401].
Rules:
1. Always write seven components: the registry now points `N` to RFC
   9554 section 2.2 [S40600], whose ABNF is `N-value = list-component
   6(";" list-component)` [S40601], exactly seven components and six
   semicolons. Empty ones are still separated: with no secondary
   surname and no generation the value ends `;;` after the suffix.
   Never write the five-component form of RFC 6350 for new cards.
   The client tests on its own phones; we write the result, or
   "not checked", on the sheet [judgment].
2. Where 9554 adds a secondary surname or generation, also write the
   value in the old family or suffix component; a reader that knows
   the new component then ignores the old one when equal [S34401].
3. Trap: several of RFC 6350's own examples carry fewer than 5
   components, such as `N;SORT-AS="Koura,Osamu":Koura;Osamu;;` (4); the
   ABNF governs, so write all the semicolons [S2].
Worked case (invented): Fulan Al-Example, no prefix, no suffix.
Seven components: `N;SORT-AS="Example,Fulan":Al-Example;Fulan;;;;;`
(6 semicolons: family, given, additional, prefix, suffix, secondary
surname, generation; the last five are empty). The five-component
form `...:Al-Example;Fulan;;;` (4 semicolons) is the old RFC 6350
form: do not write it. For the same person with a generation marker:
`N:Al-Example;Fulan;;;Jr.;;Jr.` (6 semicolons; component 5, the suffix,
and component 7, the generation, both carry `Jr.` as rule 2 says).
Count the file: each `N` line is 2 octets longer than its five-
component form, so a card with an English and an Arabic `N` is 4
octets longer; recount a QR sum that was near a capacity limit.

## The registry

The IANA registry is the list of what a reader may be asked to
understand: a new element needs expert review and an RFC [S34400].
Properties, with the RFC that defines them [S34400]:
- RFC 6350 (vCard 4.0): SOURCE, KIND, XML, FN, N, NICKNAME, PHOTO,
  BDAY, ANNIVERSARY, GENDER, ADR, TEL, EMAIL, IMPP, LANG, TZ, GEO,
  TITLE, ROLE, LOGO, ORG, MEMBER, RELATED, CATEGORIES, NOTE, PRODID,
  REV, SOUND, UID, CLIENTPIDMAP, URL, VERSION, KEY, FBURL,
  CALADRURI, CALURI.
- RFC 6474: BIRTHPLACE, DEATHPLACE, DEATHDATE. RFC 6715: EXPERTISE,
  HOBBY, INTEREST, ORG-DIRECTORY. RFC 8605: CONTACT-URI.
- RFC 9554 (2024): CREATED, GRAMGENDER, LANGUAGE, PRONOUNS,
  SOCIALPROFILE; and it extends N and ADR (below). RFC 9555: JSPROP.
Parameters [S34400]: LANGUAGE, VALUE, PREF, ALTID, PID, TYPE,
MEDIATYPE, CALSCALE, SORT-AS, GEO, TZ (RFC 6350); INDEX, LEVEL
(6715); GROUP (7095); CC (8605); AUTHOR, AUTHOR-NAME, CREATED,
DERIVED, LABEL, PHONETIC, PROP-ID, SCRIPT, SERVICE-TYPE, USERNAME
(9554); JSPTR, JSCOMPS (9555).
Values worth knowing [S34400]: KIND is `individual`, `group`, `org`,
`location` (RFC 6350), `application` (6473), `device` (6869). TEL TYPE
is `text`, `voice`, `fax`, `cell`, `video`, `pager`, `textphone`
(6350) and `main-number` (7852). ADR TYPE adds `billing` and
`delivery` (9554). TYPE `work` and `home` apply to most properties.
Default TEL type is `voice` [S34402].

## Choose by need

1. A company card as one file: `KIND:org` with `ORG` and no `N`. A
   person: `KIND:individual` (the default) with `N`, `FN`, `ORG`,
   `TITLE`. Done when the kind matches what the card is about.
2. A direct and a main line: two `TEL`, `TYPE="work,voice"` for the
   desk and `TYPE="work,voice,main-number"` for the switchboard
   [S34400]. A mobile that takes messages is `TYPE="cell,text"`.
   Write the value as a `tel:` URI with `VALUE=uri`: the standard
   says the value SHOULD be reset to a URI [S34402]. Done when each
   number has one purpose.
3. A second language for the whole card: add the property `LANGUAGE`
   (once) for the default language of the text [S34401]; it applies to
   every TEXT value that has no `LANGUAGE` parameter, and the
   parameter wins where both exist [S34401]. Keep the parameter on the
   Arabic `FN` and `N` as the playbook says. Done when each Arabic
   value is tagged `ar`.
4. Languages the person can be reached in: `LANG;PREF=1:ar` then
   `LANG;PREF=2:en` [S34402]. This is not the language of the text.
5. Arabic script tagged without choosing a dialect: the `SCRIPT`
   parameter takes a four-letter script subtag such as `Arab`
   [S34401]. RFC 9554 defines it for use with `PHONETIC`; on a plain
   name it is allowed by its description but readers may ignore it
   [judgment]. The safe tag is `LANGUAGE=ar`.
6. A phonetic Latin form of an Arabic name for a reader who cannot
   say it: a second `N` with the same `ALTID`, `PHONETIC=script`,
   `SCRIPT=Latn` [S34401]. Needs the client's confirmation of the
   spelling like any name form.
7. A building address in a tower or free zone: RFC 9554 adds
   components after the country: room, apartment, floor, street
   number, street name, building, block, subdistrict, district,
   landmark, direction [S34401]. Write the combined value in the
   street component too, so an old reader still shows it; a new
   reader ignores the street component when a new one is set
   [S34401]. Done when the
   street component holds the combined line; the client checks its own
   readers.
8. A printed address label beside `ADR`: the `LABEL` parameter,
   registered for ADR by RFC 9554 [S34401]; the `LABEL` property of
   vCard 3.0 is gone [S34402].
9. A destination for contact (a form or page): `CONTACT-URI` is
   registered (RFC 8605) [S34400]; reader support is unverified. Use
   `URL` for the website, and a page the client owns [S34402].
10. Social accounts: `SOCIALPROFILE` with `SERVICE-TYPE` and
    `USERNAME` [S34401]; confirm each handle as a governed field.

## Sort keys

`SORT-AS` is registered (RFC 6350, section 5.9) [S34400]; it goes on
`N` and `ORG`. RFC 9554 widens `N` to seven components, adding a
secondary surname and a generation marker [S34401]. A key then has up
to seven elements, as many or fewer than the components [S34401]. For
a name with the article, see the sorting section of the playbook.

## Leave out

- `GENDER`, `GRAMGENDER` and `PRONOUNS` unless the client asks and the
  person confirms: they are personal facts, not card content. In Arabic
  a gendered title can matter; the person's own form is the source.
- `PHOTO` for email use (size), `BDAY`, `ANNIVERSARY`, `RELATED`,
  `GEO` of a home: not business-card facts.
- Vendor `X-` lines: a vendor namespace is first come first served
  [S34400] and no reader is promised to keep it.
- vCard 3.0 leftovers: `NAME`, `MAILER`, `LABEL` and `CLASS` as
  properties, `CHARSET`, `TYPE=pref`, and the `intl`, `dom`, `postal`,
  `parcel` ADR types were removed in 4.0 [S34402]. Use `PREF=1`.

## Traps

- `LANGUAGE` is a parameter (RFC 6350) and, since RFC 9554, also a
  property with the same name [S34400]. The property takes no
  `LANGUAGE` parameter [S34401]; its value is a language tag.
- Two `ALTID` groups are two different properties: use one `ALTID`
  value per name form and the same value on `FN` and `N` of that form.
- Many older readers expect vCard 3.0 [judgment]. A 4.0 file with
  9554 components may show only the street line; that is why the
  combined value stays in the street component [S34401]. The client
  tests; write the result, or "not checked", on the sheet [judgment].
- The registry changes: re-read it before a new job type; the date
  above is the last update seen.

## Worked example (invented)

Najm Dental, a clinic in a Dubai tower. One card, two faces, one file:
`KIND:org`, `ORG:Najm Dental`, `LANGUAGE:en`; the Arabic clinic name
as a second `ORG` with `LANGUAGE=ar`, `ALTID=1`. `TEL;VALUE=uri;
TYPE="work,voice,main-number":tel:+97140000000`. `ADR;TYPE=work;
LABEL="Tower, 12th floor":;;Tower\, Street 1;Dubai;;;United Arab
Emirates;;;12;;Street 1;Tower;;;Area;;`. The street component keeps
the combined line for old readers. The client opened the file on its
phones; the sheet notes that one reader showed only the street line.
