# The client's typeface (5cu): where Inter and IBM Plex are forced

Read 24 December 2026. F = forced on a client's work, C = checked,
N = only named. Our own apps and site keep their fonts.

## Website (mended here)

- F `tools/lib/site-fonts.mjs`: FACES, STACK, installFonts,
  rewriteFamilies. Now the chosen faces; the old stack stays only where
  no typeface is passed (our own callers and tests).
- C `tools/lib/site-qa-files.mjs`: FAMILIES gate. Now the chosen faces.
- F `tools/lib/site-build/base.css`, `not-found.css`, `share.mjs`,
  `blocks/index.mjs`: rewritten to the chosen stack at hardening; share
  cards are set in it.
- C `tools/lib/site-provenance.mjs`: knows the shelf's files.
- C `tools/lib/site-build/css-guard.mjs`: model CSS may set no font.
  Kept.
- F `tools/lib/site-build/face-width.mjs`: headline sizes are still
  measured on Inter and IBM Plex. **Not mended.**

## Other services (listed, not mended)

- Social: `social-design.mjs` (Inter), `social-cover.mjs` (Inter),
  `social-motion.mjs` (IBM Plex), `packages/social-templates`
  `src/doc/fonts.ts`.
- Film and video: `film-board-frame.mjs`, `captions-spec.mjs`,
  `lettering-face.mjs`, `watermark.mjs`, `packages/studio/src/fonts.ts`.
- Logo and brand: `logo-kit.mjs`, `logo-stamp.mjs`, `logo-open.mjs`,
  `packages/brand-kit`, `packages/logo-library/src/type.ts`.
- Documents, cards, email, sites' components: `packages/business-kit`,
  `packages/email-build/src/tokens.ts`, `packages/signup/src/pdf.ts`,
  `packages/ui-library/src/style-systems.ts`.
- Words: `docs/standards/app-design.md` and `app-look.md` (our app:
  left). `org/settled/design.json` and `org/rules-register.json` still
  quote the replaced line. **Not mended.**

## The shelf

`tools/lib/site-fonts/shelf.json`. All OFL 1.1; the Cairo, Manrope,
Cormorant Garamond and Noto Naskh Arabic licences were read at
github.com/google/fonts. Their files are the subsets already filed with
our concept previews. Adding a face is its files, licence and one row.

## Live run

Two invented clients on the block stand-ins (stand-in words, no model
call), built and hardened, each page opened in Chromium. Pictures:
`docs/verification/site-font-choice/<client>-<lang>-<width>.jpg`.

- Perfume house: Cormorant Garamond and Noto Naskh Arabic. Both loaded,
  English and Arabic, 1440 and 390; no sideways scroll. The grey body
  text in Cormorant looks thin.
- AC repair: Manrope and Cairo. Both loaded at the same four views; no
  sideways scroll. Clear and even.
- The first run found the gate passing pages still set in Inter: a
  `font:` shorthand with a numeric weight was never read. Mended, with a
  test.
