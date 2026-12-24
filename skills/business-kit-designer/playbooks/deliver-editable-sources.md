# Playbook: deliver editable sources

## Trigger

Any kit item is nearly done. The client bought a profile and a kit and
must be able to change a name, a phone number or a page. A PDF alone is
not a kit.

## Inputs

The finished items, the libraries' outputs, the fonts and licences, the
client's tools (Word, PowerPoint, Google, none).

## Steps

1. List for each item the editable source it needs: letterhead, invoice
   and quotation as DOCX; decks as PPTX; marks and stamps as SVG; the
   profile text as DOCX where the sale includes it; fonts and licences
   for all. Done when the list is in the hand-off note.
2. Write DOCX and PPTX with real styles and named layouts, not stacks of
   boxes. DOCX is written with `docx` (MIT) [S7] and PPTX with
   PptxGenJS (MIT) [S8]; PDF merging with pdf-lib (MIT) [S9]. Done when
   each file opens in its app and a style change flows through.
2a. Office templates: `.dotx`, `.xltx`, `.potx` unless macros are asked
   for; a macro-enabled template needs its own main-part content type
   (see [Office templates](../library/j3/office-templates.md), macro
   section) [S40003]. Done when the extension and type match.
3. Right-to-left in editable files: set paragraph direction and run
   language to Arabic, use a font with Arabic glyphs, check numerals and
   punctuation. Word's automatic shaping is right but fallback fonts break
   joins; PPTX direction is per paragraph and the Arabic master's
   placeholders are right-aligned [judgment]. Done when each file is
   opened in the app and the Arabic reads, or is noted "not checked in
   <app>".
4. Read back the exported PDF for dots, joins and order. Done when the
   read-back is signed on the item proof.
5. Google copies: Docs and Slides are made by uploading the DOCX or PPTX
   to the client's own Drive, with access they grant through the secure
   form; never their password. Drive converts uploads; Docs export to
   Word and OpenDocument and Slides to PowerPoint [S6]. Ownership stays
   with the client. Open the copy and check the Arabic slide or page.
   Done when the check is recorded.
6. IDML: only layouts made for this client, in their fonts, marked "not yet
   opened in InDesign". No IDML of a client job and no INDD is promised.
   An outside designer's paid InDesign job is an owner decision.
7. Marks are delivered as SVG, EPS and PDF masters (EPS is flat RGB;
   CMYK values travel in the PDF). No native AI file is written; say so
   in the note.
8. Pack the delivery as one zip with a plain-language index: what each
   file is, which app opens it, which fonts it needs. Done when a reader
   who has never seen the job finds the right file in a minute.
9. Fonts: Own work and a client with no brand font use Inter (Inter Display
   from 20 px) and IBM Plex Sans Arabic, SIL OFL 1.1, with licence text
   beside each file (the kit registry holds Noto Sans Arabic today, so
   say which file was used). Any bought font needs a
   licence line and the client holds the licence. Done when the licence
   folder is complete.

## Decision points

- Client uses only Google: deliver the DOCX or PPTX plus the Drive copy
  they approve; keep the original as the master.
- Client wants to edit Arabic in a tool that cannot shape it: say so and
  offer the PDF as the Arabic master with text changes made by us under
  the change rules.
- Source file would expose a draft or a comment: strip internal notes.

## Quality gate

Every item has a source that opens, keeps styles and fonts, and produces
the same PDF; fonts and licences present; no internal notes.

## Output

The delivery zip and index in `design-deliverable`.

## Failure modes

- A DOCX that looks right only on the maker's machine because fonts were
  not embedded.
- A converted Google deck that flips the Arabic slide order.

## Effort

Half a day across the kit, mostly testing.

## Choosing

- DOCX and PPTX with SVG marks: a client who edits in Office. Misfit:
  a client who only uses Google; add the Drive copy they approve and
  keep the Office file as master.
- PDF as the Arabic master: Arabic edited in a tool that cannot shape
  it. Misfit: a tool that shapes Arabic, where the source is editable.
- IDML of a client job or INDD: not promised. Misfit: a client who
  owns a DTP seat, who still gets PDF and fonts.
- Strip comments and drafts: always, before hand-over.
