# Figma depth: variables, auto layout, components and hand-off

Verified: 2026-12-13

When you need X, read from the line of Y:
- What the free tier allows: "Plans".
- Tokens as variables: "Variables".
- Auto layout and components: "Auto layout" and "Components".
- Hand-off and when not to use Figma: "Hand-off" and "Choosing".

## When to use

Use when the work is screens, social templates, slide masters or a
shared kit in Figma. The tool pages (what Figma is for the agency)
are in `tools.md`; the design system rules are in `tokens.md` and
`design-system-governance.md`; developer hand-off is `dev-handoff.md`. The
agents hold no Figma connection: this page is advice for a client's own Figma
work.

## Plans

- The Starter (free) plan: one team, one folder and three files at the time of
  reading [S5114]. Plans and limits change; read the page before promising a
  client work on the free tier. Dev Mode and advanced sharing controls sit on
  paid plans, the client's own spend; nothing here needs the owner [S5114].
- Rule: advise the client not to keep the only copy of a kit in a free file
  they may have to delete to stay within limits; keep an export of the kit
  (tokens as JSON, assets as SVG) in the client's own project folder, never a
  public repository.

## Variables

Figma variables with collections and modes carry design tokens and
switch designs between contexts such as light and dark, languages or
brands [S5112].
- Types: colour, number, string and boolean.
- Collections group variables; modes give each variable one value
  per context (light, dark; English, Arabic).
- Aliases: a semantic variable (`text/primary`) points to a
  primitive (`gray/900`); designs bind to the semantic one.
- Scopes limit where a variable can be used (a colour variable for
  fills only), so people cannot pick the wrong one [S5112].
Method:
1. Primitives collection: raw colours, spacing steps, radii, type
   sizes. No mode.
2. Semantic collection: roles (surface, text, border, accent,
   danger) with modes for light and dark (and per brand if needed).
3. Component collection: only where a component needs its own token.
4. Bind every fill, stroke, spacing and radius to a variable; check
   with the selection panel that nothing is a raw value.
5. A language mode can hold string variables: swap English and
   Arabic text across a template for a bilingual set.
Depart when: a one-off social graphic needs no tokens.
Trap: modes multiply; three brands x two themes x two languages is
twelve states to test. Keep modes to the axes you ship.

## Auto layout

- Flows: vertical, horizontal and grid; wrap moves children to a new
  row or column when they no longer fit [S5113].
- Resizing: fixed, hug contents, or fill container; set it on each
  child; a card that should grow is `fill` inside a `hug` parent.
- Spacing: gap between items, padding inside the frame; bind both to
  spacing variables.
- Absolute position: a badge or icon that floats at a corner.
- Rule: build every component in auto layout so text length changes
  (Arabic is longer or shorter than English) resize it. Test with
  the longest real string.
- Trap: nesting five levels deep; flatten where the structure
  does not help.

## Components

- Variants: a component set holds states (default, hover, pressed,
  disabled) and sizes as properties; name properties by meaning.
- Component properties: text, boolean (show icon), instance swap.
- Right to left: build a mirrored variant, or use a direction mode;
  check icons that carry direction (`iconography.md`).
- Libraries: publish a library; detach as little as possible;
  governance in `design-system-governance.md`.

## Hand-off

- Name layers and frames for developers; mark ready frames; use
  sections and a cover page; write notes beside the frame.
- Exports: set export presets (SVG for icons, PNG at 2x and 3x,
  PDF for print) and the naming rule in `naming.md`.
- Developer inspection: Dev Mode is paid [S5114]; on the free plan
  hand over the spec in a table (`dev-handoff.md`).

## Choosing

- A responsive product screen kit or a design system: Figma, with
  variables and auto layout. Not Canva.
- A one-off social graphic with a quick team edit: Canva
  (`tools-canva-depth.md`).
- Print files: not Figma as the final press tool; export a PDF with
  care and check CMYK conversion with the printer (`print.md`).
- Vector illustration at depth: Inkscape or a vector tool
  (`tools-inkscape.md`).
