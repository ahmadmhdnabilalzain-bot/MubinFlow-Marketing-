# App design study: what leading product companies do

Why: LEDGER 4qv holds the client app to the level of Anthropic and
peers. This is the evidence behind `app-design.md`. No text or image
of any site is kept here; only measured values and patterns.

## Method and limits

- Read the public, signed-out pages of claude.com, anthropic.com,
  linear.app, vercel.com, notion.com, stripe.com, and one Arabic-first
  product, tabby.ai (Arabic, UAE), plus anghami.com/ar for type.
- Counted values in each site's live stylesheets (font sizes,
  weights, tracking, radii, shadows, durations, easings, focus rules,
  reduced-motion and right-to-left rules). A count is a vote for a
  value, not proof of how it looks.
- Screenshot capture of these pages was attempted twice with the
  repo's capture tool and a plain headless browser; both crashed for
  lack of memory on the shared machine. So the visual points below
  (density, empty states, loading, forms) are marked **recall**: from
  these companies' public design-system documentation and product
  use, not from a capture. They are to be confirmed by the paid
  blind comparison that `tools/app-judge.mjs` prepares.
- Captures stay outside the repository (LEDGER public-repo rule).

## Measured: type

- claude.com: own sans, serif and mono; sizes 13, 15, 16, 25; weights
  400, 480, 500; tracking +.01em body, -.02em large.
- anthropic.com: own sans and serif; 11, 12, 13, 14, 16, 22, 28, 48;
  400 to 700; about -.6px from 30 px up.
- vercel.com: Geist and Geist Mono; 12, 13, 14, 16, 18, 20, 24, 32, 40,
  48; weights 450, 550, 600; tracking -.96px at 24 to -3.84px at 64.
- stripe.com: Sohne variable; .75, .875, 1, 1.125, 1.25 to 2.5rem;
  300, 400, 500, 600; tracking -.01 to -.025em.
- linear.app: own sans; 12, 13, 16; 400, 500; -.005 to -.02em.
- notion.com: Inter-based cut, serif accent; 16 base, large display;
  400 to 700; fine negative tracking on display.
- tabby.ai (Arabic): Tabby Sans with IBM Plex Sans Arabic and Ping
  Arabic; 12, 14, 16, 20, 36, 44, 60; 400, 500, 700; tracking near 0.

## Measured: shape, depth, motion

- claude.com: radii 4, 8, 10, 12, 14, pill; 1px ring plus soft 24px
  shadow; .15, .2, .25, .3 s; ease-out, (.23,1,.32,1).
- anthropic.com: radii 2, 4, 8, 12, 16; ring, 54px modal shadow; .15,
  .2, .3, .5 s; ease-out, (.16,1,.3,1), (.4,0,.2,1).
- vercel.com: radii 4, 6, 8, 12, 16, pill; ring tokens, menu and modal
  shadows; .1, .15, .2, .3 s; (.16,1,.3,1), (.32,.72,0,1).
- stripe.com: radii 8, 16, 20; long soft layered shadows; .15, .25,
  .3, .36 s; (.25,1,.5,1) used 33 times.
- linear.app: radii 5, 6; inset hairlines; .16 s; ease-out.
- tabby.ai: radii 6 to 24; inset ring; .07, .1, .2, .3 s; ease-out,
  (.32,.72,0,1).

Focus and access, counted: claude.com `outline: 2px solid`, offset 2
and 4 (22 rules); vercel.com focus ring as a token (14 uses) and 37
reduced-motion blocks; stripe.com 41 reduced-motion blocks and a
focus outline token; notion.com focus ring colour as a token; right
to left: vercel.com 295 rules, notion.com 726, stripe.com 144.

## Findings (what makes them feel premium)

1. **A small, steady type scale.** UI text is 12 to 16 px; most of the
   page is 13, 14 and 16. Few sizes, used everywhere. Headlines jump,
   they do not creep. (All sites.)
2. **Fine weights, not bold.** 400, 500, 600 carry everything; variable
   faces add 450, 480, 550. Bold 700 is rare. (claude.com, vercel.com.)
3. **Tight display tracking, loose small text.** Big type is pulled in
   (-.02em and more); small caps and labels are opened (+.01 to .05em).
   Arabic keeps tracking at 0. (vercel.com, stripe.com, anthropic.com;
   tabby.ai and notion.com for Arabic.)
4. **Depth by hairline, not shadow.** A 1px ring (`0 0 0 1px`, alpha
   border) separates surfaces; real shadows are only for menus, dialogs
   and floating panels. (linear.app, vercel.com, claude.com, tabby.ai.)
5. **Few radii, used by role.** 6 to 8 px controls, 12 to 16 px cards
   and sheets, a pill only for tags and chips. (vercel.com, claude.com.)
6. **Colour is restraint.** Neutrals plus one accent; state colours are
   tints of the palette and live as named tokens that swap for dark.
   Borders are alpha greys so they sit on any surface. (vercel.com,
   claude.com, notion.com token sets.)
7. **Motion is short and exits fast.** 100 to 300 ms, usually 150 to
   200; ease-out or an out-expo curve for entrances; in-out only for
   large moves; nothing bounces. Every site gates motion behind
   `prefers-reduced-motion`. (stripe.com, vercel.com, claude.com.)
8. **Focus is a designed object.** A 2 px ring with 2 to 4 px offset
   (or a ring token), always visible on keyboard, never removed without
   a replacement. (claude.com, vercel.com, notion.com.)
9. **Right to left is built with logical properties.** `margin-inline`,
   `inset-inline`, `:dir(rtl)`; the Arabic face is chosen on purpose
   (IBM Plex Sans Arabic at tabby.ai, Noto Sans Arabic at notion.com,
   Tajawal at anghami.com), set larger and with open leading, and the
   `lang` and `dir` are on the root.
10. **A type identity, not a default.** Each company ships its own face
   or tunes one (Anthropic Sans and Serif, Geist, Sohne, Notion's Inter
   cut). We cannot buy one: we tune Inter and IBM Plex Sans Arabic
   (both OFL, self-hosted) and keep the pair consistent in weight.

## Recall: product patterns (to confirm by capture)

- **Density.** Product screens are denser than their marketing pages:
  44 px touch rows on phone, 32 to 36 px rows on desktop; generous
  outer margin, tight inner rhythm on a 4 px grid. (linear.app, Stripe
  dashboard, Vercel dashboard.)
- **Empty states** carry one line of what this place is for, one line of
  what to do, one primary action; a quiet icon, no illustration crowd.
  (Linear, Notion, Vercel.)
- **Loading** shows the shape of the content (skeleton, no spinner for
  anything over a blink), keeps the layout still, and fades in.
  (Stripe, Linear, Vercel.)
- **Forms** label above the field, hint below, error replaces hint in
  the state colour with an icon and words (never colour alone), the
  primary action says what it does ("Send for review"), and validation
  waits until a field is left. (Stripe, Vercel, Linear.)
- **Status** is a dot plus a word, never a word alone and never a
  colour alone. (Vercel deployments, Stripe payments, Linear issues.)
- **Toasts** are short, bottom-centre on phone, dismissible, announced
  to screen readers, and carry an undo where one exists. (Linear,
  Vercel.)

## Arabic-first note

tabby.ai (Arabic) sets `lang="ar" dir="rtl"`, uses IBM Plex Sans Arabic
beside its Latin face, and 20 px as its most common Arabic size where
Latin is 14 to 16. That backs the repo rule (design-foundations) of
setting Arabic about 10 percent larger with leading near 1.8, in its
own face, and not mirroring the Latin layout letter for letter:
numerals, codes and Latin names stay left to right inside an isolate.
