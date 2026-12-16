# TypeScript for client sites

Verified: 2026-12-13 (TSConfig reference read; compiler run here).
Re-read 2026-12-14: TSConfig reference (tsc 7.0.2 current on npm),
handbook narrowing, Vite build guide [S20608][S20609][S20610].

Use when: a build has more than a handful of script files, takes data
from a CMS or API, or will be maintained by someone else; or when a
client asks "plain JavaScript or TypeScript". Not for: a landing page
with one inline script (types add a build step and no safety).

Map: settings from "tsconfig starting point"; data edges from "Types
stop at the network"; the choice from "Choosing".

## tsconfig starting point

- Rule: turn on `strict`. The reference now lists `strict` as default
  true, but write it in the file anyway so the intent is read. It
  switches on the whole strict family at once; do not start loose and
  tighten later, because the first hundred errors are the cheapest.
  [S5406]
- Add `noUncheckedIndexedAccess`: it adds `undefined` to any
  un-declared field and to array reads, so `prices["x"].toFixed()`
  fails to compile. [S5406]
- Add `verbatimModuleSyntax`: the import syntax you write is the
  syntax emitted, so type-only imports use `import { type Foo }` and
  are erased reliably. [S5406]
- Set `"moduleResolution": "bundler"` and `"module": "esnext"` when a
  bundler (Vite, Next, Astro) builds the site; use `nodenext` for code
  that Node runs directly (a serverless function, a script). [S5406]
- Since TypeScript 6.0 `types` defaults to `[]`: no `@types` package
  loads on its own, so list the ones used (`"types": ["node"]`) or
  Node globals fail to resolve. Older versions loaded all visible
  `@types`. [S20608]
- `bundler` resolution never needs file extensions on relative
  imports; `node16` and `nodenext` do in ESM files. [S20608]
- Set `noEmit: true` when the bundler transpiles; `tsc` then only
  checks. Run it in CI as `tsc --noEmit`. [judgment]
- Optional, stricter: `exactOptionalPropertyTypes` separates "missing"
  from "set to undefined". Worth it for API payload types; noisy for
  UI props. [S5406][judgment]
- Ran here (tsc 7.0.2): with `--strict` alone, `o.n` on an optional
  argument failed, but `prices["b"].toFixed(2)` and `xs[5] + 1`
  compiled. Adding `noUncheckedIndexedAccess` made both fail
  (TS2532), which is the bug a CMS lookup hides.

## Types stop at the network

- Rule: a type annotation on `fetch(...).json()` is a promise, not a
  proof. Anything from a CMS, a form post or a webhook is `unknown`
  until a runtime check passes. [judgment]
- Starting point: one schema library (Zod or Valibot) per project.
  Define the schema once, infer the type from it, parse at the edge:
  `const order = OrderSchema.parse(await req.json())`. Handle the
  failure as a 400 with a safe message, never a stack trace.
- Narrow with discriminated unions, not casts. A `status: "paid" |
  "failed"` field with a `switch` and a `never` default makes a new
  status a compile error. [S5407]
- Trap: `as SomeType` silences the compiler and moves the bug to
  production. Allow it only after a parse, in a test file, or with a
  comment that says why it is true.
- Trap: `any` spreads. Ban it with the lint rule
  `@typescript-eslint/no-explicit-any` and use `unknown` plus a parse.
- Generics: use one when the same code works on several types and the
  output type follows the input (`function first<T>(xs: T[]): T |
  undefined`). If the type parameter appears once, drop it; a
  generic that only hides `any` is `any` again. [judgment]
- Trap: a generic `fetchJson<T>(url)` that casts inside. It promises
  a `T` it never checked. Take the schema as the argument and return
  `z.infer` of it, so the check and the type cannot drift apart.

## Where it pays and where it does not

- Pays: CMS content models, price and cart maths, form payloads,
  webhook handlers, shared constants (events in the data layer), and
  anything two people touch.
- Does not pay: a one-off animation script; a snippet pasted into a
  tag manager (which will not run TypeScript anyway).
- Cost: a type-check step in CI (seconds) and a build step. On a
  Vite or Astro project there is no extra step: they transpile
  without checking, so `tsc --noEmit` is the gate. [S5418][judgment]
- Vite's production bundle targets Baseline Widely Available by
  default: Chrome and Edge 111, Firefox 114, Safari 16.4 (guide read
  2026-12-14; npm shows Vite 8.4.2). Set `build.target` only when the
  client's analytics need older phones; the lowest is es2015. [S20610]

## Choosing

- TypeScript with strict plus a schema at each edge: fits a store
  front end, a configurator, a booking flow, anything with money or
  personal data. Misfit: a static brochure site whose only script
  toggles a menu.
- JSDoc types checked by `tsc --checkJs`: fits a small team that wants
  checks with no build change, or a WordPress theme with a few
  scripts. Misfit: a large app (types become comments nobody reads).
- Plain JavaScript: fits a landing page with under about 100 lines of
  script and no data edge. State it in the hand-over; do not apologise
  for it. [judgment]

## Quality gate

Done when `tsc --noEmit` passes in CI with `strict`,
`noUncheckedIndexedAccess` and `verbatimModuleSyntax`; no `any` and no
unexplained `as`; every external payload is parsed by a schema; and the
schema file is the single source of the type.
