# Framework: Word, Google Docs and slide templates for clients

Verified: 2026-12-14

## When to use

A client will write documents or slides without a designer. The
delivered template must keep working when someone else types. Delivery
of source files is in
[editable sources](../../playbooks/deliver-editable-sources.md); the
email signature is in
[email signature](../../playbooks/make-the-email-signature.md).

## Rule: styles first, direct formatting never

1. Build the look as a theme: colours, heading and body fonts, effects
   [S7917]. Styles reference the theme, so a theme change flows; a
   style with a fixed colour does not follow a new theme [S7917].
2. Define a small set of styles: Title, Heading 1 to 3, Body, Caption,
   Table text, List, Quote. Name them in plain words.
3. Page setup: A4, margins set, header and footer with page numbers,
   a first-page option, a section for landscape tables.
4. Save as a template: .dotx, or .dotm with macros [S7917]. Leave the
   user's Normal.dotm alone when the look is used only sometimes
   [S7917].
5. Slides: edit the theme and layouts in the master (Google: Slide,
   Edit theme) [S7918]; set fonts there so they keep their link
   [S7918]. Make 6 layouts: title, section, text, two columns,
   image and quote, closing.
6. Where Arabic is chosen: build a right-to-left twin of each style,
   or a separate Arabic template, and test with real text (see
   [Arabic setting](../../frameworks/arabic-setting-and-kashida.md)).
7. Fonts: if the client's machines lack the brand font, name a
   fallback; a font that is not embedded will change on another
   machine [S7917]. Which fonts Microsoft serves, from which builds,
   and how to embed: see [Office cloud fonts](
   ../m7/office-cloud-fonts.md).
8. Test: a second agent that did not build it writes one page, one
   table and one slide; fix what it breaks.

## Macro-enabled templates: the exact part content type

The main part of the package declares its type in
`[Content_Types].xml`; it must match the file extension. Wrong type,
file will not open [judgment]. Verbatim from the Open XML SDK source
[S40003]:
- Word `.dotm`: "application/vnd.ms-word.template.macroEnabledTemplate.
  main+xml" (written as one string, no space)
- Excel `.xltm`: "application/vnd.ms-excel.template.macroEnabled.main+xml"
- PowerPoint `.potm`:
  "application/vnd.ms-powerpoint.template.macroEnabled.main+xml"
- Without macros: Word `.dotx` "application/vnd.openxmlformats-
  officedocument.wordprocessingml.template.main+xml"; Excel
  "application/vnd.openxmlformats-officedocument.spreadsheetml.
  template.main+xml"; PowerPoint "application/vnd.openxmlformats-
  officedocument.presentationml.template.main+xml".
Not read: ECMA-376 itself [unverified]. Ship `.dotm` only when the
client asks for macros; the default is `.dotx`.

## Starting points [judgment]

- Body 10.5 or 11 pt Calibri-class fallback unless the brand font is
  licensed for the client's machines.
- Line spacing "Exactly" in points [S7910].
- Table style with repeat header and cell margins [S7911].
- A page of instructions in the template, deleted on first use.

## When to depart

A fixed legal form: the form owner's file wins. A one-off proposal:
skip the template; build the document directly.

## Trap

Direct formatting: the user selects text and changes the font by hand;
two months later every document differs. Lock styles where the
software allows and teach the style gallery.

## Choosing

- A staff of ten using Word: .dotx with styles. Not a Word file
  copied each time: copies drift.
- A team on Google Workspace: a theme in Slides and a styled Doc
  copy marked as the template. Not an Office file converted by
  upload: layouts and fonts change.
- A sales deck that agents edit: master with locked layouts. Not a
  free canvas.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

"Hayat Dental" (invented) in Al Ain: a letter, a quote and a 6-layout
deck in Word and PowerPoint, plus an Arabic letter the client chose.
The writer test
found the quote's table lacked a repeat header; fixed and re-tested.
Paid fonts and Microsoft 365 are the client's own spend. A new
paid tool of ours needs the owner.
