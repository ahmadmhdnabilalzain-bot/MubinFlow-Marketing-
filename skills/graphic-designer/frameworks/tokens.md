# Design tokens and component libraries

Verified: 2026-12-06

## When to use

Use when a client will have more than ten assets a month, when more
than one designer or agent touches the brand, or when a developer needs
the styles. Skip a full token system for a one-off asset: a palette
sheet is enough.

## What a token is

A named design decision stored once and reused: colour, dimension, type
family, weight, duration, easing, shadow, border, gradient, typography
bundle. The Design Tokens Format Module 2025.10 is a stable Final
Community Group Report, not a W3C standard; it defines core types
(colour, dimension, font family, font weight, duration, cubic Bézier,
number) and composites (stroke style, border, transition, shadow,
gradient, typography) [S19]. Tools differ in how much they implement;
export a JSON file and check it round-trips.

## Structure [judgment]

Three tiers:
1. Primitive: raw values: `colour.green.900 = #12372A`.
2. Semantic: roles: `colour.surface.brand`, `colour.text.on-brand`.
3. Component: `button.primary.bg`.
Rule: designs reference semantic or component tokens, never primitives.
Rebranding a season (Ramadan) then changes the semantic layer only.

## Naming

Lowercase, dot or slash separated, role before value:
`colour.text.muted`, `space.4`, `radius.card`, `type.headline.lg`.
Spaces scale uses the closed set from the hierarchy framework.

## Build the library

1. Audit existing assets; list every colour, size and style in use.
2. Collapse to the smallest set that covers them.
3. Define tokens, then 12 to 20 components: button, input, card, tag,
   header, footer, carousel slide types, ad frames, story frames, quote
   card, stat card, logo lockups.
4. Document each component's variants, states and do/do-not.
5. Publish as files the client can load (a JSON export; Figma or
   Canva kits are the client's own to build); see tools.
6. Version the library with a changelog; breaking changes need the
   Creative Director's sign-off.
Done when a second agent can produce an on-brand asset using only the
library.

## Worked mini-example

Tharwa Advisory token excerpt (fictional):
```
colour.brand.navy-900   #0B2545
colour.brand.amber-500  #E8A33D
colour.surface.page     {colour.neutral.50}
colour.text.default     {colour.neutral.900}
space.4                 16px
radius.card             12px
type.headline.lg        family display, 700, 56/64
```
Semantic tokens point to primitives with braces so one change flows
through.

## Failure modes

- Tokens named by value (`blue-500` used for errors). Name by role.
- Too many near-duplicates (twelve greys); collapse.
- A library nobody can find: no entry point. Put a one-page index at
  the root of the shared folder.

## If results are bad, check first

Whether the failing assets use tokens at all. If designers override
values by hand, the library is missing a needed component or style.

## Choosing

- More than ten assets a month, or several hands: a three-tier token
  set. Not a one-off palette sheet; that costs less for a one-off.
- A client with a developer: JSON that round-trips to CSS variables.
  Not a PDF of values.
- Seasonal skin: change the semantic layer only. Not new primitives.
- A client in Canva: brand colours and fonts in the tool's kit. Not a
  token file nobody opens.
- A client with their own Figma: a variables set they load; check the export,
  since tools implement the format differently [S19].

## Traps

- Components bound to primitives: a rebrand changes forty places.
- Names that contain the value (`blue-900-new`): they lie after a
  change; name the role.
- Token file and design file out of step; give one owner and a date
  for each release.
