# Design systems and tokens

Use when a site has more than one template, more than one language,
more than one person editing, or an inherited look that has drifted.
Do not use for a single campaign page: a short style note in the
`landing-page-build` is enough. [judgment]

Verified: 2026-12-16

Map: "What a senior owns" and "Order of work" are the method; "The
numbers" are starting values; "Layers and mapping", "Component rules"
and "Styling approach and libraries" are the rules of the system;
"Tokens as data" and the checks come last.

## What a senior owns, decides and refuses

- Owns the written system: tokens, components, rules for use, and the
  way each reaches the live platform.
- Decides the smallest system that serves the site. A marketing site
  needs 12 to 20 components, not 80. [judgment]
- Refuses to build page after page with hard-coded colours, sizes and
  spacing once a second template exists: every later change costs a
  page-by-page edit.
- Refuses to invent brand values. Colours, type and logo rules come
  from the brand guidelines the `graphic-designer` signed; see
  [brand and art direction](brand-and-art-direction.md).

## Order of work

1. **Audit what exists.** Look at five pages with `site_look` (colours,
   fonts, headings) and list distinct values. Done when you hold counts:
   text colours, background colours, font sizes, spacing values,
   button styles. More than 12 distinct greys, 8 font sizes or 3
   button looks means drift. [judgment]
2. **Set tokens in four layers.** Primitive (`blue-600: #1d4ed8`),
   semantic (`color-action`, `color-text-muted`), component
   (`button-bg`), and theme override (dark, Arabic mode, high
   contrast). Pages use only semantic and component tokens. An
   override changes semantic tokens only, never a component's rules.
   Done when no page rule holds a raw value. [judgment]
3. **Validate pairs before naming them.** Every text and background
   pair that the system allows is checked at 4.5:1 (3:1 for large
   text and for UI parts). Record the ratio beside the token. [S10]
4. **Define components with states.** Each component has anatomy,
   variants, and the states default, hover, focus, active, disabled,
   error, loading. Done when focus is drawn for every control.
5. **Document use and the Arabic behaviour.** One page per component
   with the spec fields below, including when to use and not, content
   limits and RTL behaviour.
6. **Map to the platform.** See
   [no-code and CMS builds](../playbooks/no-code-and-cms-builds.md).
   Done when each token has a named home in the build (a `theme.json`
   key, a Webflow variable, a `config/settings_schema.json` setting)
   and the staff hand-over names where each lives and who may edit it.
7. **Set governance.** Who may add a token or component, how it is
   versioned, and how the client's staff are told. Done when the
   rule is one paragraph in the hand-over notes.

## The numbers a senior starts from

All are starting points; change with reason. [judgment]

- Type: base 16 px; scale ratio 1.2 to 1.25; at most 6 sizes on a
  marketing site; body line height 1.5 to 1.6 Latin, 1.6 to 1.8
  Arabic, because Arabic letters carry marks above and below.
- Spacing: a 4 px base with steps of 4, 8, 12, 16, 24, 32, 48, 64.
- Radius, shadow, border: three values each at most.
- Breakpoints: a mobile base, then 768 and 1200 px, added only where
  the layout breaks. See [responsive layout](responsive-layout.md).
- Target size 44 by 44 CSS px for main actions and primary controls,
  with an 8 px gap between neighbours [judgment]; anything
  tapped on a phone is 44 by 44 or more, 48 for the main action. [S10]

## Layers and mapping

- Name by role, not value: `color-action`, never `color-blue`. A
  primitive is read only by a semantic token. [judgment]
- Keep a written map, one row per token: design variable (Figma
  collection and name), code variable (`--color-action`), home in the
  build, and the layers it feeds. Done when a new designer or developer
  finds any token in either place by its name alone. [judgment]
- A theme override sits in its own block (`[data-theme="dark"]`,
  `:lang(ar)`), listing only the semantic tokens that change.

## Component rules

- Small and single-purpose: one job, named props with types, no hidden
  coupling to a parent or to global state, testable alone. [judgment]
- No premature abstraction: build the first use inline, copy for the
  second, extract on the third when behaviour and semantics match, not
  only looks. Less code that does the job is the better code.
  [judgment]
- A one-off editorial section may break the system for a named reason
  (the idea needs it); it still uses the tokens. Record the reason in
  the hand-over notes. [judgment]
- Each new dependency is vetted first:
  [vet an app or plugin](../playbooks/vet-app-or-plugin.md).
- Spec fields, one block per component: purpose; semantics (element,
  role, name); states; keyboard keys; responsive behaviour; validation
  rules and messages in both languages; tokens used. Done when no field
  is blank or marked "n/a" without a reason. [judgment]
- Controls with a state change (a switch, a toggle) move the knob and
  the colour together, in 120 to 150 ms, and the target never moves.
  [judgment]
- A date or time field takes Arabic digits, works in RTL and by
  keyboard, and shows its format as a hint. [judgment]

## Styling approach and libraries

- One primary styling approach per project: utility classes (Tailwind),
  CSS modules, scoped component styles, or plain CSS with tokens. Mixing
  two doubles the places a value can live. CSS-in-JS only for a stated
  reason (runtime theming, a library constraint). [judgment]
- A component library (Radix, React Aria, Headless UI, shadcn-style
  copied components) gives behaviour and keyboard handling, not design.
  Restyle it to the tokens, rerun the keyboard and screen-reader
  checks, and test RTL (the library's direction provider). [judgment]
  Check its licence and support before use.

## Tokens as data

- The Design Tokens Community Group format stores each token as an
  object with `$value` and `$type`; the file extension is
  `.tokens.json` and the media type `application/design-tokens+json`.
  It is a Community Group draft (module 2025.10), not a standard, so
  treat it as a convenient exchange file. [S195]
- Figma keeps tokens as variables in collections, with modes for
  contexts such as light and dark; the same mechanism can carry an
  Arabic mode for type size and line height. [S196]
- Components in Figma are a main component with linked instances,
  variants and component properties; an edit to the main flows to all
  instances. [S197]

```json
{ "color": { "action": { "$type": "color",
  "$value": "#1d4ed8" } } }
```

Checked: valid JSON; structure follows the draft's `$type` and
`$value` keys. [S195]

## How this agent gets the result

- Figma and Figma Dev Mode: the agent has no Figma tool. The client's
  designer or the `graphic-designer` works the file; the agent writes the
  token table and component specs they build from, and reads what a
  developer sees in Dev Mode (measurements, generated code, ready
  statuses) from the files they send. [S198]
- It can measure what is live: `site_look` for colours and fonts.
- Brand files come from the `graphic-designer` (`brand_kit`).

## Failure modes and how to catch them

- Token sprawl: tokens named by value (`blue-500` used as "primary").
  Catch: search the system for any primitive used directly in a page.
- Components with no focus or error state. Catch: state matrix check.
- A system with no Arabic mode: the Arabic page breaks line height.
  Catch: render every component in `ar` before sign-off.
- A new token added in a page builder, never in the document. Catch:
  audit with `site_look` before the handover (our own site: quarterly).

## Worked example: Sahaab Skin Clinic

Audit of the booking page and four others: 19 distinct text colours,
11 font sizes, 4 button looks, two font families, Arabic absent. The
agent proposes 14 semantic colour tokens (each pair checked, brand
teal fails 4.5:1 on white, so a darker `color-action` is requested
from the `graphic-designer`), 6 type sizes, 8 spacing steps, 12
components, and an Arabic mode with line height 1.8. Faisal, the
operations manager, receives one page: where the tokens live in the
WordPress theme and who may change them.
