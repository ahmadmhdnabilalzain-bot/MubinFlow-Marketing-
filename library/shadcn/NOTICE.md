# Notices

The components in `ui/` are copied from shadcn/ui (documented CLI and
registry, style `new-york-v4`, checked 2026-12-17), as shadcn itself
intends: the source lives in our code and we change it freely. shadcn/ui
is MIT licensed, so commercial use is allowed provided the notice is
kept. The licence text is in `LICENCE.shadcn-ui.md` and must stay here
while any file of `ui/` stays (a test checks it).

Copyright (c) 2023 shadcn. MIT License.

Their runtime needs (not installed in this repository): `react`,
`radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`. A
client site that uses them adds them to its own build.

Nothing of Aceternity UI is copied (LEDGER 4ni): its free components
carry no licence. We study its effects and build our own.
