# Token governance: owner, review, drift, regression, versions

Use when more than one person edits a design file or a site and a
colour, size or spacing has moved without anyone deciding it. Build
the tokens first: [design system and tokens](design-system-and-tokens.md).

Decision rule: a token changes only by a reviewed change to the token
file, released under a new version number. A value changed anywhere
else is drift: revert it or promote it through review, never leave it.

Verified: 2026-12-13

## Owner

1. Name three roles in the hand-over notes [judgment]: who signs brand
   values (the graphic-designer), who maintains the semantic and
   component tokens (you), who approves a change (the client's
   authorised user). Done when each role has one named owner: an agent or a
   client contact.
2. The design file may propose; the token file decides. Keep the
   design tool's variables and the code tokens as one list, moved by
   an exchange file (`.tokens.json`, a Community Group draft [S195]) or
   by a script. Done when a change in one place is a pull in the other,
   never a second typing. The map of design names to code names lives
   in [design system and tokens](design-system-and-tokens.md).
3. Lock global styles in the builder so staff edit content, not tokens
   ([no-code and CMS builds](../playbooks/no-code-and-cms-builds.md)).

## Review

A token change request holds: old value, new value, every colour pair
it touches with ratios in both themes and both languages, the pages
that use it (search the build for the token name), and a screenshot
diff. The reviewer is not the author [judgment]. Done when the request
shows no pair below 4.5 to 1 (3 to 1 for large text and controls).

## Detect drift

- Count: more than 12 greys, 8 sizes or 3 button looks is drift (see
  the audit in the design system file).
- Compare: before each handover (weekly on our own site), a script reads the
  computed colours, sizes and
  spacing on one page per template, per language, per theme, and lists
  any value not in the token file with its page and selector [judgment].
  Done when the list is empty or each item has a ticket.
- Look: Playwright compares a page with a reference screenshot using
  `toHaveScreenshot()`; the first run creates the references. Rendering
  varies with operating system, browser, hardware and headless mode,
  so run the comparison where the references were made. [S259]
  Rule: references are replaced only inside a token-version change; a
  difference on a page the request did not name fails the review.

## Version a release

Semantic Versioning: MAJOR for an incompatible change, MINOR for added
backward-compatible function, PATCH for a compatible fix. [S260]
Applied to a token file [judgment]:

- MAJOR: a token is removed or renamed, or its role changes, or a
  theme override (dark, Arabic) is added or dropped.
- MINOR: a token is added, or a value changes in a way visitors see.
- PATCH: a value fix nobody sees, a note, a name typo.

Each release note: version, date, tokens changed (old to new), pages
affected, the restore point ([staging and rollback](
staging-and-rollback.md)). Done when the live site's token version is
written in the hand-over notes and matches the file.

## Failure modes

- Two copies of the list, one in the design tool and one in code,
  edited on different days. Catch: the comparison before each handover.
- A reference screenshot replaced to make a failing run pass. Catch:
  references change only with a version number.
- A brand value "fixed" for contrast by changing hue. Catch: only
  lightness moves ([colour tokens](colour-tokens-oklch.md)).

## Choosing

- **Strict review, or light review**: strict (a written change note and
  a second reader) for tokens that touch every page (colour roles,
  type scale, spacing); light (one reader) for component-level values.
- **Automated drift check, or a periodic audit**: automated on any site
  with more than one editor; a quarterly audit for a single-editor
  site (our own; a client's is theirs, 4rz). Does not fit: a one-page site with
  no design file, where the
  CSS is the system.
- **Version bump rule**: major when a token is removed or renamed,
  minor when one is added, patch when a value is corrected. Record
  which pages are affected.
- **Trap**: a token renamed in the design file and not in the code;
  run the diff both ways before release.
