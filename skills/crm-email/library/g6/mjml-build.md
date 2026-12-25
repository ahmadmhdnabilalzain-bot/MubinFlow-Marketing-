# MJML: build responsive email from a short markup

Verified: 2026-12-13

MJML turns short tags (`mj-section`, `mj-column`, `mj-text`) into the
nested tables, conditional comments and inline styles that email needs
[S6105]. It is MIT licensed (npm) and free. It is a build tool: the
output HTML is what you send and what you test.

## When to use, and when not

Use for any template a team will edit twice or more, or a set of
templates that share a header and footer. Do not use for a one-off
plain-text style note, and do not use to escape testing: MJML output
still renders differently per client ([rendering](email-client-rendering.md)).

## Run here

`npm i mjml@5.4.1` in a scratch folder, then `npx mjml file.mjml -o
out.html`. It compiled the Arabic sample in the
[RTL file](rtl-email-build.md) to 5.9 KB of HTML with `lang="ar"`
and `dir="rtl"` on the wrapper. Version 4.18.0 also compiled it. Running
`scripts/email-check.mjs` on that output found `lang`, `dir`, `alt` text and
`role="presentation"` all present and one item only: no unsubscribe link,
which the sample did not have. Pin the version in the build sheet; output
changes between majors.

## Rules: rule, start, depart, trap

1. **One head, shared parts.** Start: `mj-attributes` for fonts and
   sizes, `mj-include` for header and footer, `mj-preview` for the
   preheader. Depart when a client's platform only accepts one
   pasted HTML block: still build in MJML, paste the output. Trap:
   editing the output HTML by hand, which the next build erases.
2. **Width 600 px, columns stack on phones.** Start: `mj-body
   width="600px"`. Depart for a plain-looking note: one column.
   Trap: three columns of 200 px that stack in an order the reader
   did not expect; put the key column first in the source.
3. **Merge tags survive the build.** Platforms use `{{ name }}`,
   `*|FNAME|*` or `%%name%%`. Start: compile with the tag in place,
   then search the output for it. Trap: a tag inside an attribute the
   compiler rewrote.
4. **Add `mj-raw` only for what the platform needs** (a conditional
   block, an unsubscribe tag). Trap: pasting scripts, which email
   strips and spam filters distrust.
5. **Includes are a path risk.** `mj-include` reads files from disk;
   the CLI limits them to the input folder and allowed roots. Never
   compile a template that came from a client without reading it.

## Choosing

- **MJML** fits a team or a template family that changes; not a
  client whose operator pastes into a drag-and-drop editor only.
- **Platform drag-and-drop builder** fits a client who edits alone;
  not a design with Arabic layout, where the builder's direction
  options are often too coarse ([RTL](rtl-email-build.md)).
- **Hand-written tables** fit a tiny fix to a sent template; not a
  new build, because nobody can maintain it.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Version pinned; build command in the sheet; merge tags found in the
output; output checked with `scripts/email-check.mjs`; includes read.
