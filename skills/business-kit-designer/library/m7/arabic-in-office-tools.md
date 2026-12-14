# Arabic in Word, Excel and slides: the bidirectional traps

Verified: 2026-12-14 (Microsoft's and Google's right-to-left help
pages read; no Office or Google program was run here).

Use when: a client's own staff will edit an Arabic or bilingual
template in Microsoft Office or Google Docs, or an editable file comes
back with scrambled punctuation. Not for: type setting and kashida in
DTP (see [Arabic setting](
../../frameworks/arabic-setting-and-kashida.md)); the template build
(see [office templates](../j3/office-templates.md)).

The file-format elements behind these traps are in [Word direction
elements](word-direction-elements.md); font download and embedding are
in [Office cloud fonts](office-cloud-fonts.md).

Map: the rules from "How the program decides"; the traps from
"Traps"; the test from "The test paragraph"; the choice from
"Choosing".

## How the program decides

- Text direction is set per paragraph with the Left-to-right and
  Right-to-left buttons in the Paragraph group on the Home tab; the
  buttons only appear when a right-to-left language is enabled, and a
  keyboard for that language must be on to type it [S10653].
- Context direction (Excel, Access fields and some boxes): the first
  strong character decides. A first strong right-to-left letter makes
  the order right to left and the text right-aligned; a first strong
  Latin letter makes it left to right; neutrals follow the paragraph
  until a strong character arrives [S10653].
- Each ligature and diacritic is a discrete unit for select, find and
  replace, even when joined [S10653].
- Direction and alignment are separate settings: a right-aligned
  paragraph can still run left to right, and the fix is direction
  first [judgment].

## Traps

1. Punctuation on the wrong side (a full stop or colon at the start of
   an Arabic line): the paragraph is left to right. Set direction on
   the paragraph, then retype nothing.
2. A line starting with a Latin brand name or digits becomes a left to
   right line in context mode, and the Arabic words after it
   reorder. Put an Arabic word first or set the direction on the
   paragraph, not by context [judgment].
3. Numbered lists and bullets: set the list direction with the
   paragraph; test that the number sits on the right.
4. Tables: the table's own direction, not just the cell text, decides
   which column is first; an Arabic table reads from the right column.
5. Mixed digits: the style must say Western digits (see [Arabic
   setting](../../frameworks/arabic-setting-and-kashida.md)); a copied
   line may bring Eastern digits.
6. Fonts: a template that names a font the client lacks falls back to
   one that may not join well. Use a font the client's computer has or
   embeds, and name the fallback (see the font notes in the office
   templates file).
7. Slides and charts: chart axes and legends do not always mirror;
   check each chart; speaker notes follow their own direction.
8. Headers, footers and page numbers: set direction there too; they
   are separate stories in the document.
9. Google Docs, Sheets and Slides: see the next section; run the test
   paragraph in the client's own account before promising a template.

## Set-up on the staff machine

- Typing needs the keyboard layout for Arabic added in Windows; Alt+Shift
  toggles between installed keyboards, and the Language bar shows the
  current one [S10653].
- The display language (menus) and the authoring language are separate.
  A staff member can keep English menus and type Arabic. Setting a new
  editing language as preferred makes it the default in all Office
  programs, so tell staff before they change it [S10653].
- The paragraph buttons only show when a right-to-left language is
  enabled; a template that "has no direction button" usually means the
  language is not enabled on that machine [S10653].
- Rule: ship a one-page set-up note with every Arabic template: add the
  keyboard, check the two buttons, run the test paragraph [judgment].

## Google Docs, Sheets and Slides

- The right-to-left controls appear on their own when a file holds
  right-to-left text or when you type it; they can be forced from the
  home screen: Menu, Settings, "Always show right-to-left controls",
  and the setting covers all three apps [S13210].
- Docs: the Paragraph direction button on the toolbar sets one
  paragraph. A table has its own setting: Format, Table, Table
  properties, Column order, Right-to-left or Left-to-right [S13210].
- Sheets: the Direction button flips the columns of the current sheet
  only, not the others; the Cell direction button sets one cell.
  Typing right-to-left text flips a cell by itself and it flips back
  when you type left-to-right [S13210]. So a cell that mixes scripts
  follows what was typed last [judgment]: set the cell direction by
  hand in a shipped template.
- Slides: Paragraph direction on the format toolbar, per text box
  paragraph [S13210]. There is no theme-level direction in the help
  page, so set it per layout placeholder and test [unverified].
- Trap: a Docs template copied from Word keeps its direction, but a
  new paragraph typed by staff follows the keyboard language; tell
  staff to check the button on each pasted block [judgment].
- Trap: a Sheets workbook with one sheet flipped and the others not
  shows columns in two orders; flip every sheet or none.

## The test paragraph

Use one paragraph with: an Arabic sentence, a Latin brand name in the
middle, a price in Western digits with a dirham sign, a phone number, a
colon and a full stop at the end, a bullet list of three, and a two
column table. Open it in the client's tool; each item in its right
place means the template is ready.

## Worked example (invented)

Dar Al Hikma Training sends back a certificate letter where full stops
sit at line starts. The template set direction by context; the first
word is a Latin course code. Fix: paragraph direction right to left in
the style; the code in its own run; the test paragraph passes. The
style, not the line, was the repair.

## Choosing

- Google Workspace client: ship a styled Doc copy and set direction on
  each sheet and cell. Misfit: an Office-only client, who needs the
  .dotx instead.
- Direction set in the paragraph style: any shipped template. Misfit:
  none; but a style cannot fix pasted text, so give staff a one-line
  note on the direction button.
- Context direction: a spreadsheet of mixed entries. Misfit: a
  document with Latin lead words in Arabic lines.
- A locked PDF form: a letter nobody edits. Misfit: staff who change
  names; give them the template.
- A DTP file: a printed item. Misfit: staff who edit weekly; give
  them the office template.

## Quality gate

The test paragraph passes in the client's tool; styles carry the
direction; fonts available or named with a fallback; digits set;
charts checked; a short staff note shipped.
