# WordPress theme and block code

Verified: 2026-12-13 (WordPress developer handbooks read).

Use when: a WordPress build needs a custom theme, a block, a pattern or
a security review of code. Not for: site set-up, plugins and hosting
(see [WordPress build and maintain](../../playbooks/wordpress-build-maintain.md)),
builder work (see
[no-code and CMS builds](../../playbooks/no-code-and-cms-builds.md)).

Map: block themes from "Block theme and theme.json"; blocks from
"Custom blocks"; safe code from "Escape, validate, nonce"; the choice
from "Choosing".

## Block theme and theme.json

- Rule: a block theme keeps design decisions in `theme.json`: colour
  palette, font sizes, spacing, layout widths, and per-block styles.
  The file configures both the editor and the front end, so a setting
  appears once. [S5435]
- Starting point: define the palette, a fluid type scale and a spacing
  scale as presets; set `layout.contentSize` and `wideSize`; turn off
  custom colours and sizes the client should not use (`custom: false`).
  Map the presets to the brand tokens (see
  [design system and tokens](../../frameworks/design-system-and-tokens.md)).
- Trap: hard-coded hex values in block CSS. Use the preset variables
  (`var(--wp--preset--color--primary)`) so a palette change is one edit.
- Trap: Arabic. Declare `lang` and `dir` through the site language;
  use logical properties in the CSS; test a block with long Arabic
  titles (see [bilingual and RTL pages](../../playbooks/bilingual-rtl-pages.md)).
- Starting point for templates: HTML templates in `/templates` and
  parts in `/parts`; patterns in `/patterns` for reusable layouts
  that editors insert.

## Custom blocks

- Rule: a block's identity lives in `block.json`: name, title,
  category, attributes, supports, and the script and style files.
  Use `apiVersion` 3 for new blocks, as the current handbook example
  does. [S5437]
- Starting point: scaffold with the official `@wordpress/create-block`
  tool; use `supports` (colour, spacing, typography) instead of
  writing your own controls; render dynamic blocks (a listing, a price)
  in PHP with a `render` file so the front end is always current.
  [judgment]
- Static against dynamic: static blocks save HTML into the post
  (fast, but a markup change breaks old posts); dynamic blocks save
  attributes and render on the server (safe to change). Choose
  dynamic when the markup will evolve.
- Trap: shipping the editor script on the front end. Declare
  `editorScript`, `script` (front end) and `viewScript` separately.
- Trap: a block that stores a client's phone number as an attribute
  in 300 posts. Store shared data in a setting or option once.

## Escape, validate, nonce

- Rule: escape late. Escape at the moment of output, with the function
  that matches the place: `esc_html()` inside an element, `esc_attr()`
  in an attribute, `esc_url()` in a link. [S5436]
- Validate and sanitise input on the way in (`sanitize_text_field`,
  `absint`), and check capability (`current_user_can`) before any
  change. [judgment]
- Nonces prove that a request came from a screen your code showed. A
  nonce is not a number used once: WordPress accepts the current and
  previous half of its lifetime, so with the default 24 hours the real
  lifetime is 12 to 24 hours. Never use a nonce as authentication, only
  as a guard against forged requests. [S5438]
- Starting point: every form handler checks the nonce, the capability
  and the input, in that order; every database query with a variable
  uses `$wpdb->prepare()`.
- Trap: trusting `$_POST` because the form is on your own page.
- Trap: a custom REST route with `permission_callback` set to
  `__return_true` that writes data. Write routes check capability.

## Choosing

- Block theme with theme.json and patterns: fits a new build where the
  client's team edits pages in the editor. Misfit: a heavily
  interactive app (use a framework front end with WordPress headless).
- Classic theme: fits maintaining an old build with PHP templates and a
  large plugin set; migration to blocks is a separate scope.
- Child theme: fits a purchased theme that must get a few changes
  (keep updates safe). Misfit: a theme whose update would break the
  changes anyway.
- Custom block: fits a repeated, branded component (a price table, a
  menu card). Misfit: something a pattern with core blocks already
  does.
- Plugin: fits behaviour that must survive a theme change (a form
  handler, a custom post type). Put code the design depends on in the
  theme, code the content depends on in a plugin. [judgment]
- Headless WordPress: see [headless CMS modelling](headless-cms-modelling.md).

## Quality gate

Done when the theme passes the WordPress Theme Check plugin and
PHP lint; all output is escaped by place; every handler checks nonce,
capability and input; queries use `prepare`; the palette lives in
`theme.json`; and a child or backup route exists for updates.
