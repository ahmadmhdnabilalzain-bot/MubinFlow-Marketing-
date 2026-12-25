# Playbook: make the QR code and the vCard it may hold

Verified: 2026-12-14 (RFC 6350 and the Denso Wave QR pages read today).

## Trigger

A printed card, deck or sign carries a QR, with a vCard inside it when
the contact is the point. The code writes it; you decide its content and
prove it. No `.vcf` file, digital card page or tag is delivered.

## Inputs

Data sheet rows for the person or company, the QR destination the client
confirmed, the item the code sits on.

## Steps

1. Write the vCard as version 4.0 [S2]. Fields: `FN`, `ORG`, `TITLE`,
   `TEL`, `EMAIL`, `URL`, `ADR`, optional `PHOTO`. Done when the file
   opens in a reader and each field matches the sheet.
2. Carry the Arabic name as a second `FN`; both name lines take `ALTID`
   and `LANGUAGE` (see "Bilingual names" below), because `FN` may repeat and
   those two parameters mark alternative representations [S2]. Phones
   may drop the second `FN`; also put the Arabic form in `NICKNAME`, and
   ask the client to open it on
   their phones [judgment]; if nobody did, write "not checked on
   phones". Sorting: see below.
3. Fold lines at 75 octets and use CRLF line ends [S2]. The limit is
   in octets (bytes), not letters: in UTF-8 an Arabic letter is two
   octets, a space or a Western digit one, and the property name and
   parameters count too. A multi-octet letter is never split: fold
   before it. The fold is CRLF then one space; that space counts in
   the next line's 75. Worked: `NOTE;LANGUAGE=ar:` is 17 octets, so 58
   remain on the first line, and the next letter that would reach 76 starts
   the continuation line. Count with a script (octets of each physical
   line, not characters) and save the count. Done when no line passes
   75 and a strict reader accepts the file.
4. Decide the QR payload: the vCard itself (never on a card), a link to the
   client's contact page, or the web address. A link survives a changed phone
   number; a vCard works offline. Done when the choice and its reason are
   written on the sheet.
5. Confirm the destination with the client. The client controls the link;
   if the site moves, printed codes break. Ask for a stable address or a
   redirect they own. Done when the destination is `confirmed by client`.
6. Choose the version from the payload bytes and the module size from
   the printed width, and write both sums on the sheet
   ([print arithmetic](../frameworks/print-arithmetic.md)). Then
   generate the code at error correction level M or higher; M, 15 per
   cent, is the level most often chosen, and Q is 25 per cent [S4].
   Use Q where a logo or finish may damage it. Black on a light ground
   with a contrast check; quiet zone four modules; on a card at most
   14 mm (card-bans 92), so a short link only
   ([print arithmetic](../frameworks/print-arithmetic.md)) [judgment].
   Done when the code is written as SVG.
7. Scan-back gate: decode the written file and the rendered proof in
   code and compare the text to the payload. Done when both agree and
   the log is saved. The client may also scan the printed proof; a scan
   nobody did is written "not checked on phones". A failing code returns
   to step 6; it never ships on a guess.
8. Never recolour or round a code to match the brand without a scan test;
   a logo in the middle needs level Q or H and a fresh test.
9. No tracking links in a code: the link goes to its plain address.

10. Registry check: before the file ships, read each line against the
   [vCard registry](../library/m7/vcard-property-registry.md): every
   property and parameter must be registered [S34400]; no vCard 3.0
   leftovers; one `ALTID` per name form. Worked case: a file carried
   `LABEL` as a property for the office address; 4.0 removed it
   [S34402]; it became the `LABEL` parameter on `ADR` [S34401], and
   the street component kept the combined line. Done when each line
   maps to a registry row.

## Bilingual names: ALTID and LANGUAGE on each line

Rule [S40001]: the parameter pair goes on every line of the name in
every language, the first line too, not only the second.
1. Each language form is its own line of the same property: `FN`,
   `N` and `TITLE`, `ORG` where shown in both. RFC 6350 5.4: "translations
   of a property in multiple languages generates multiple property
   instances having different LANGUAGE (Section 5.1) parameter that
   are tagged with the same ALTID value."
2. Both lines carry the same `ALTID` and their own `LANGUAGE`
   (a tag of RFC 5646: `en`, `ar`). "Property instances without the
   ALTID parameter MUST NOT be considered an alternative
   representation of any other property instance."
3. `N` has "Cardinality:  *1" and `FN` "Cardinality:  1*": a second `N`
   is legal only with the same `ALTID`, because "Property instances
   having the same ALTID parameter value count as 1 toward cardinality."
   Without it the card has two `N` lines and is invalid.
4. The value is an opaque string compared for equality, and ALTID values
   are not unique across property names: `FN` and `N` may both use `1`.
   A different job title in each language is not an alternative: give
   it a new `ALTID`.
Worked case (invented): Fulan Al-Example, in English and Arabic.

    FN;ALTID=1;LANGUAGE=en:Fulan Al-Example
    FN;ALTID=1;LANGUAGE=ar:فلان المثال
    N;ALTID=1;LANGUAGE=en:Al-Example;Fulan;;;;;
    N;ALTID=1;LANGUAGE=ar:المثال;فلان;;;;;
    TITLE;ALTID=2;LANGUAGE=en:Director
    TITLE;ALTID=2;LANGUAGE=ar:مدير

Wrong, three ways: no `ALTID` on the Arabic `N` (two `N`, illegal); the
English line untagged (RFC: "Second line should probably have
ALTID=1"); `ALTID=1` and `ALTID=2` on the two `TITLE` lines (two
different titles). Done when each language pair shares one ALTID and
each line has its LANGUAGE.

## Sorting and the three name forms

The problem: a name that begins with the Arabic definite article (Al,
or the joined form) is filed by a contact list under the article's
letter unless told otherwise, so a chief executive named Al-Example
lands under A with every other "Al". The vCard 4.0 `SORT-AS` parameter
exists for this: it carries the string used for sorting, and without
it a sorting algorithm can file the card in the wrong place
[S2, RFC 6350 section 5.9, read].
1. Put the structured name in `N` with seven components, six
   semicolons (family; given; additional; prefix; suffix; secondary
   surname; generation: RFC 9554 section 2.2 [S40600]; empty ones
   still separated; see [the registry](
   ../library/m7/vcard-property-registry.md)) and add `SORT-AS` to it;
   the standard allows the parameter on `N` and on `ORG` (sections
   6.2.2 and 6.6.4), and the section on
   `FN` does not list it, so the sort key goes on `N` [S2, read].
   Its value is a comma-separated list with as many or fewer elements
   as the property has components, and it is case-sensitive [S2].
2. The key is the name without the article, family first. Invented
   case: `N;SORT-AS="Example,Fulan":Al-Example;Fulan;;;;;` with
   `FN:Fulan Al-Example`. The contact files under E, after Example,
   not under A. A company named with the article takes the same
   parameter on `ORG`: `ORG;SORT-AS="Example Trading":Al Example
   Trading`.
3. The Arabic name stays the second `FN` tied by `ALTID` (step 2). Give
   the Arabic family part its own sort key without the article, written
   in Arabic letters, on a second `N` that shares the `ALTID`
   [judgment]; the value is then in the script the reader sorts in.
4. One contact holds three name forms, kept in one record table on the
   data sheet, each with a status:
   - Passport form: as printed in the passport, client-confirmed;
     used for contracts, signatures and forms.
   - Card form: as confirmed for the card; used for the card, the email
     signature, `FN` and `N`.
   - Arabic form: as confirmed in Arabic; used for the Arabic face and
     the second `FN`.
   One rule: a document with legal effect takes the passport form; the
   card, email signature and vCard take the card form; Arabic items take
   the Arabic form. Never merge the three or fix one from another.
5. Ask the client to try a contact whose name starts with the
   article on their own phones, and write down what they report. Whether a
   phone's contacts app honours `SORT-AS` is
   `[unverified]`; no primary page was read. If a reader ignores it,
   the card is still correct; say so in the hand-off note.

## Decision points

- Long payload makes a dense code: shorten it with a link before making
  the code bigger.
- Contact page does not exist yet: build the code to a page the client
  has created and confirmed; never to a placeholder.
- A code on a slide: size it for the back row, not by the card rule.

## Quality gate

Decode equals payload from the rendered proof; destination confirmed;
the vCard passes a strict reader; Arabic name present in a form each
phone keeps.

## Output

SVG code and the decode log, delivered with the item.

## Failure modes

- A code scanned only on the screen it was made on.
- A destination that redirects through a staging site.
- A vCard with a photo larger than the signature limit of the mail it
  travels in; leave `PHOTO` out for email use.

## Effort

An hour per person set; the decode check is the slow part.

## Choosing

- vCard 4.0 file on the QR: a slide or page where the contact is
  the point. Misfit: a printed card, which takes a short link.
- Short link to a contact page: a card or slide needing a large
  margin of error. Misfit: a page that does not exist yet; never a
  placeholder.
- Size by viewing distance: a slide. Misfit: the card limit of
  14 mm.

## Sourced figures and traps

- Folding: content lines SHOULD be folded to 75 octets, not counting
  the line break; a multi-octet character must stay whole; a fold is
  CRLF plus one space or tab [S2]. Arabic letters take two octets
  each, so an Arabic line folds earlier than a Latin one: fold by
  octets, never by characters.
- ALTID: two instances are alternatives of one property only when
  name and ALTID are both identical; values are opaque strings and
  not unique across property names [S2]. Use one ALTID per name form.
- Quiet zone: Denso Wave says a white space of 4 modules is needed
  around the code [S83][S17201]; the margin is part of the size.
- Error correction: L about 7, M 15, Q 25, H 30 per cent of codewords;
  Denso Wave names M as the most often chosen [S4][S17201].
- Trap: a code that is decorated or distorted by image processing may
  not read, and Denso Wave says such a code cannot be called a QR Code
  [S17201]; scan every proof.
