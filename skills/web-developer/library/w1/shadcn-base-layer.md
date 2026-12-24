# shadcn/ui as our base component layer

Use for any site built in React with Tailwind. Take buttons, cards,
badges, inputs, labels and separators from here before writing your
own. Verified: 2026-12-17.

## Why it is allowed

shadcn/ui is MIT licensed: commercial use is allowed if the notice is
kept. It is meant to be copied into your code, not installed as a
package. The notice lives in `library/shadcn/NOTICE.md` and the
licence text beside it; a test fails if either is missing.

## How a site uses it

1. Copy the files you need from `library/shadcn/ui/` into the site,
   with `lib/utils.ts`, and carry the notice into the site's own
   NOTICE file.
2. Add what they import to the site's build: `radix-ui`,
   `class-variance-authority`, `clsx`, `tailwind-merge`. These and
   Tailwind are not on `site_workspace`'s install allowlist: report
   "not built: needs <name>" and write the component by hand.
3. Set the colours and radius from the client's tokens (the design
   system), not shadcn's defaults. [judgment]
4. To add another component, use shadcn's documented CLI or registry,
   copy the result into `library/shadcn/ui/`, wrap lines to 80.

## What it is not

Aceternity UI is not on this layer. Its free components carry no
licence, so nothing of it is copied; we study its effects and build our
own in [our effects library](our-effects-library.md) (LEDGER 4ni).
