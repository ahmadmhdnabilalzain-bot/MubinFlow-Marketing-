# Questions: business-kit-designer, unit A13

Technical questions only (4gs). Keys give the file and source. Level tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### A1 (selection)
A vCard needs a tower, floor and street address. Which registry route?
RFC 9554 adds ADR components (room, apartment, floor, street number,
street name, building, block, subdistrict, district, landmark,
direction) after the country. Also write the combined line in the
street component so an old reader still shows it. Not the vCard 3.0
`LABEL` property: it was removed in 4.0.
`library/m7/vcard-property-registry.md` [S34401][S34402].

### A2 (expert)
The Arabic name needs a sort key without the article. Which property?
`SORT-AS` on `N` (and on `ORG`); RFC 9554 widens `N` to seven
components, so the key may have up to seven elements.
`library/m7/vcard-property-registry.md` [S34400][S34401].

### A3 Which registered property says a card is for a company, not a person?
`KIND:org` (values: individual, group, org, location, application,
device). `library/m7/vcard-property-registry.md` [S34400].

### A4 (selection)
A matt-laminated job on coated board, sheet says PSO Coated v3. Which set?
The ECI lamination profile for PSO Coated v3 (matt film). Not the bare
FOGRA51 profile, and not FOGRA49, which is built on FOGRA39, unless the
printer's sheet names ISO Coated v2.
`library/f2/print-condition-data-sets.md` [S34403][S34404].

### A5 The stock is not chosen yet. What do you convert to?
Nothing yet: keep the brand values, write "conversion pending stock".
If a proof must go ahead, a stated assumption (FOGRA51 coated or
FOGRA52 uncoated) written on the proof; never approve colour from it.
`library/f2/print-condition-data-sets.md` [S34404].

### A6 (expert)
Which ISO 12647-2:2013 printing conditions are FOGRA51 and FOGRA52?
FOGRA51: condition 1, premium coated. FOGRA52: condition 5, wood-free
uncoated white. `library/f2/print-condition-data-sets.md` [S34404].

### A7 A client's staff see the wrong font. What do you check first?
Whether the font is on Microsoft's cloud list (Dubai is; most open-source
Arabic fonts are not); that Optional connected experiences is on; that
`fs.microsoft.com` is not blocked; then the build and embedding.
`library/m7/office-cloud-fonts.md` [S34405][S34407].

### A8 Which Office builds serve cloud fonts on Windows and macOS?
Windows: build 16.0.9203 or later. macOS: Word, PowerPoint, Outlook and
OneNote 16.17 (180909); Excel 16.39. Outlook on the web, iOS and Android
and Publisher off Windows: not available.
`library/m7/office-cloud-fonts.md` [S34405].

### A9 (selection)
Dark mode: swap the logo by media query, or one logo on a plate?
A plate or keyline PNG for a mixed fleet: Gmail, Outlook Windows and
Yahoo ignore the media query. The swap only helps Apple Mail and
Outlook on macOS, web and mobile.
`library/m7/email-client-support-tables.md` [S34408].

### A10
An Arabic signature flips its English block in Gmail on a phone. Fix?
Gmail mobile web applies right to left to the whole message when it holds
Arabic; set `dir="ltr"` on the English table. Put `dir` on a span inside
a link, not on the `<a>`, for Outlook Windows.
`library/m7/email-client-support-tables.md` [S34408].

### A11 Which alignment values do you avoid in a signature, and why?
`start`, `end` and `match-parent`: Outlook Windows and Yahoo do not
support them. Use `left` or `right`.
`library/m7/email-client-support-tables.md` [S34408].

### A12 (expert)
Does `-dPDFX=3` make a PDF/X-3 file that you may call compliant?
No. It asks for one; a valid file needs the definition file and an ICC
profile, and only the printer's checker decides. Write "made with",
not "compliant". It forces level 1.3, allows only Gray or CMYK
conversion, embeds all fonts and flattens transparency.
`library/m7/ghostscript-pdfx-switches.md` [S34409].

### A13
Which Ghostscript manual lines disagree on PDF/X versions, and what do you do?
One line says versions 1, 3 and 4; a warning says only 1 and 3. Treat
X-4 as unproven and have the client ask the printer.
`library/m7/ghostscript-pdfx-switches.md`
[S34409].

### A14 A 90 by 55 mm card, 3 mm bleed on the MediaBox. What TrimBox offsets?
3 mm = 8.504 pt on each side: `[8.504 8.504 8.504 8.504]` for
`PDFXTrimBoxToMediaBoxOffset`; BleedBox stays the MediaBox by default.
Check with `pdfinfo -box`.
`library/m7/ghostscript-pdfx-switches.md` [S34409].

### A15 What does `w:bidi` in `w:pPr` change, and what does it not?
It lays the paragraph out right to left (indent, alignment, tabs,
text direction). It does not reorder the text inside; that comes from
`w:rtl` on runs and the Unicode algorithm.
`library/m7/word-direction-elements.md` [S34411][S34412].

### A16 (selection) Where does each of bidi, rtl, bidiVisual and rtlGutter sit?
bidi: paragraph `pPr` (and section `sectPr`). rtl: run `rPr`.
bidiVisual: table `tblPr`. rtlGutter: `sectPr`.
`library/m7/word-direction-elements.md` [S34411][S34412][S34413][S34414].
