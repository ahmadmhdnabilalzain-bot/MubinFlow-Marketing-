# Questions (M7, kit mapping, documents, preflight): business kit

Answer from the pack alone. Each shows the expected answer and file.
Level: basic, senior or expert. Selection questions are marked.
Files are under skills/business-kit/library/m7/.

### Q1
Level: basic. Why build a mapping table before any kit layout?

Expected: One row per guideline rule with the kit items it touches and a test;
  it exposes gaps and conflicts before proof.

File: guideline-to-kit.md

### Q2
Level: senior. The guideline gives hex colours only. What does the kit do?

Expected: Convert once with the printer's profile, record the build, mark it
  derived and propose it to the Creative Director; never edit the guideline.

File: guideline-to-kit.md

### Q3
Level: senior. The logo's minimum size is larger than a pen allows. What now?

Expected: Use the variant the guideline names or ask for one; never shrink below
  the minimum.

File: guideline-to-kit.md

### Q4
Level: expert. Grid and Arabic reading order conflict on an Arabic item. Which
wins?

Expected: The Arabic reading order for Arabic items; record the departure and
  reason as judgment.

File: guideline-to-kit.md

### Q5
Level: expert. Selection. A kit of seven items and a single card are both
requested. How much mapping each?

Expected: Full mapping table for the kit of five or more; a three-line check for
  the single card.

File: guideline-to-kit.md

### Q11
Level: basic. What is Gmail's signature limit?

Expected: Up to 10,000 characters, and an image counts toward it.

File: email-signature-clients.md

### Q12
Level: senior. Why keep a signature in a table with inline styles?

Expected: Outlook renders HTML with Word's engine and a subset of CSS, so layout
  tables and inline styles are the safe base; test each client.

File: email-signature-clients.md

### Q13
Level: senior. Why put dir=rtl as an attribute on the Arabic block?

Expected: CSS alone can be dropped on paste; the attribute survives; Latin names
  and numbers go in their own spans.

File: email-signature-clients.md

### Q14
Level: expert. What does the signature script check?

Expected: Size at most 10,000 characters and 10 KB, width at most 600 px, real
  text, alt and size on images, dir=rtl when Arabic is present.

File: email-signature-clients.md

### Q15
Level: expert. Selection. A firm of 400 staff wants a pasted HTML signature.
Which route?

Expected: The central signature tool of their mail system; pasting per person
  does not scale; the HTML template suits staff up to a few dozen.

File: email-signature-clients.md

### Q16
Level: basic. How is paragraph direction set in Word?

Expected: With the Right-to-left paragraph button in the Paragraph group on
  Home, shown only when a right-to-left language is enabled.

File: arabic-in-office-tools.md

### Q17
Level: senior. What decides direction in context mode?

Expected: The first strong character; a Latin first word makes the line left to
  right and reorders the Arabic after it.

File: arabic-in-office-tools.md

### Q18
Level: senior. Full stops sit at the start of Arabic lines in a template. Fix?

Expected: The paragraph is left to right; set direction right to left in the
  paragraph style rather than retyping.

File: arabic-in-office-tools.md

### Q19
Level: expert. Name three bidirectional traps beyond punctuation.

Expected: Tables whose own direction is wrong, charts and legends that do not
  mirror, headers and footers set separately, digits changing set.

File: arabic-in-office-tools.md

### Q20
Level: expert. Selection. Staff edit weekly in Google Docs. Template in Docs, or
a DTP file?

Expected: The office template; but Docs' RTL controls were not read, so run the
  test paragraph there first; a DTP file does not suit weekly editing.

File: arabic-in-office-tools.md

### Q21
Level: basic. Which command shows whether fonts are embedded?

Expected: pdffonts; the emb column must read yes.

File: preflight-profiles.md

### Q22
Level: senior. How do you tell an RGB file from a CMYK file when inkcov reports
both the same?

Expected: Search the page content for fill operators: rg is RGB, k is CMYK;
  inkcov reports in CMYK and cannot tell.

File: preflight-profiles.md

### Q23
Level: senior. What happened to boxes set only in setpagedevice?

Expected: They were lost; a TrimBox set through pdfmark survived in the test.

File: preflight-profiles.md

### Q24
Level: expert. Is -dPDFX=3 alone a valid PDF/X file?

Expected: Not proven; the documentation says the pdfx_def.ps example is needed
  for a valid file; no marker was found in the test output.

File: preflight-profiles.md

### Q25
Level: expert. Selection. The printer demands a certified PDF/X report. Use the
free commands?

Expected: No, ask for their tool or the owner's licence for a certified checker;
  the free commands are a quick pass, not certification.

File: preflight-profiles.md

### Q26
Level: basic. How many finishes per item until the base is signed?

Expected: One.

File: choosing-process-and-finish-by-item.md

### Q27
Level: senior. Selection. 300 business cards with a pen-writing area. Finish?

Expected: Uncoated stock and no lamination or UV on the writing area; not gloss,
  which will not take ink.

File: choosing-process-and-finish-by-item.md

### Q28
Level: senior. Selection. Business cards a garage crew handles with wet hands
every
day. Stock and finish?

Expected: Wipe-clean stock or lamination after a wipe test; not uncoated, which
  stains.

File: choosing-process-and-finish-by-item.md

### Q29
Level: expert. Selection. A clinic card has fine Arabic strokes and the client
wants foil. What do you do?

Expected: Sample first; fine strokes close up under foil; apply the finish to
  the logo only or leave the Arabic flat.

File: choosing-process-and-finish-by-item.md

### Q32
Level: expert. A client's signature pads its logo cell with `padding` on a
`<p>` and the Outlook for Windows build shows uneven gaps. Why, and what
do you build instead?

Expected: Outlook 2007 to 2019 supports padding only on table cells
  (partial) and gives one vertical padding for all cells of a row, the
  biggest value; put the padding on `<td>` cells, one value per row, and
  test the client's own mail.

File: email-client-feature-data-signature.md

### Q33
Level: expert. A client wants signatures set for all staff through the
Gmail API. Which resource and methods, and what does Gmail do to the HTML?

Expected: Resource `users.settings.sendAs`; list or get to read, patch or
  update to set the `signature` field; Gmail sanitises the HTML before
  saving it; the signature is added to new emails only; the client's
  consent and access come first.

File: email-client-feature-data-signature.md

### Q30
Level: senior. What did the Scribus run show about bleed?

Expected: An 85 by 55 mm card with 3 mm bleed exported a PDF of 91 by 61 mm with
  TrimBox 3 mm in; the font was embedded; Arabic was not tested.

File: dtp-tools-and-dielines.md

### Q31
Level: expert. Selection. A client has no Adobe licence and wants an
Arabic letterhead they can edit. Tool?

Expected: A Word template with right-to-left styles, tested with a full
Arabic paragraph on the client's machine; not a design file they cannot
open.

File: dtp-tools-and-dielines.md

### Q34
Level: basic. Does a finished PDF prove itself CMYK because inkcov printed four
numbers?

Expected: No; inkcov gave the same numbers for the RGB and CMYK copies. Search
  the colour operators.

File: preflight-profiles.md

### Q35
Level: senior. A kit folder has a printed card and a phone page per person.
What must the QR on that page carry, and why?

Expected: The vCard itself, so a scan saves the contact with no network and
  does not die with a page.

File: digital-business-card.md

### Q36
Level: senior. Why does every row of the guideline mapping table end in a test?

Expected: So someone can run it; "looks on brand" is not a test.

File: guideline-to-kit.md

### Q37
Level: expert. A conversion pass leaves a font unembedded although an earlier
pass had it embedded. What is the likely cause and rule?

Expected: The pass ran without /prepress settings; embed on every pass.

File: preflight-profiles.md

### Q38
Level: expert. Selection. A client wants view counts on a digital card. What do
you say?

Expected: The page cannot count views; that needs the client's own accounts,
  so it is named as a gap, not promised.

File: digital-business-card.md
