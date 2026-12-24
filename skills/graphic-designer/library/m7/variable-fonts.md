# Variable fonts: using and designing them

Verified: 2026-12-14 (MDN and Google Fonts pages read; no variable
font was built here).

Use when: a brief names a variable font, a site needs several weights
at one file size, a brand wants a custom weight, or Arabic and Latin
must share one weight scale. Not for: font licences (see [font
governance](../../frameworks/font-governance.md)); static lettering
(see [lettering method](../j10/lettering-method.md)); the
FontForge tool (see [FontForge](../f1/tools-fontforge.md)).

Map: what from "What"; use from "Using"; design from "Designing";
choice from "Choosing".

## What

- A variable font holds a continuous range along one or more axes in
  one file. Five axes are registered: weight, width, slant, italic and
  optical size; a designer may add custom axes with a four-letter tag
  [S10603].
- Registered axis tags are lower case; custom tags are upper case, and
  names are case-sensitive [S10603].

## Using

1. Load with `@font-face` and give a weight range, for example
   `font-weight: 200 900`. Use the standard CSS properties
   (`font-weight`, `font-stretch`, `font-style`, `font-optical-sizing`)
   first [S10603].
2. Use `font-variation-settings` only for custom axes or values the
   properties do not reach; it overrides the properties and is
   the lower-level syntax [S10603].
3. Google Fonts serves variable families and lets a page ask for an
   axis range [S10604]. Self-host for privacy and speed if the client
   asks; see the licence first.
4. Check the Arabic file: many Arabic families are variable on weight
   only; width and optical size are rare [judgment]. Confirm the
   range, then test the heaviest weight for joins and dots.
5. Fallback: a static file for older software. Design tools differ in
   support; test the tool the client edits in.

- Rule: use the weight range you need, not the full range; the file
  is the same but the system stays disciplined. Pick named instances
  (Regular, Medium, Bold) as the tokens; use in-between values only
  for one effect, such as a hover.
- Trap: a different named weight in Arabic and Latin looking unequal.
  Match the stroke thickness, not the number (see [Arabic type](
  ../../frameworks/arabic-type.md)).

## Designing

- Build masters at the extremes of each axis, with compatible
  outlines: same points, same order, same direction [judgment]. A
  designspace file lists axes and masters; fontTools builds the font
  from it. Those docs were not read today; read them before you
  start [unverified].
- Start with weight only. Add width after the weight set looks even.
- Arabic: dots and joins must interpolate cleanly; test at both
  extremes and halfway. A contextual form that breaks at one weight
  breaks the family.
- Needs the owner: a commercial release, a foundry licence or a
  paid editor. The free route is FontForge or a fontTools script.

## Choosing

- Variable font: a site with four or more weights or a design system.
  Misfit: one weight used once; a static file is smaller.
- Static families: email, documents, Office tools, print vendors that
  ask for static files. Misfit: a responsive site with weight changes.
- Custom axes: a brand with a living weight or width effect. Misfit:
  a brand that never moves its type.
- A commissioned variable family (the client hires the designer): a
  brand with years of use. Misfit: a campaign; license an existing one.

## Quality gate

Named instances listed; the Arabic range tested at each end;
fallback set; licence filed; file weight measured; no unrequested
axis exposed in the brand kit.
