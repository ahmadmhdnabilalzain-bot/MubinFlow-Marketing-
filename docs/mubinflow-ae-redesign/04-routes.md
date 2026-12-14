# 04 Routes: three ways to upgrade, and the choice

> **Revision 2 (LEDGER 4ih, 4ii, 4ij, 4ik, 4il). This block replaces
> anything below that conflicts with it.** The first version of this
> document assumed an upgrade in place, an HR base with sectors on top,
> and a Marketing page with a price table. Since then the owner has ruled:
> a full rework; six products (two live, four coming soon) with no HR or
> payroll product or headline; Marketing is the agency's own service, not
> software for sale, so it has no page or prices here and its card leads to
> its own site (one configurable placeholder URL); every other card opens
> the contact form with that product selected (early-access wording for
> coming-soon ones, no dates); one data entry adds a product; the footer
> legal line stays as it is. The "smartest agency in the UAE" line is
> still declined (no evidence) and left for the owner.


Fixed by the owner (LEDGER 4if): the **logo and the palette do not
change**. Every route below uses ink `#10151c`, paper `#f4f6f8`,
white, the greys `#434c59` `#5b6471` `#aeb7c4` `#e9edf1`, and the
highlighter `#f7c948`. Where a route needs a state colour it is a tint
or a line of one of these (stated per route); no new hue is added.
Kept from the source: Astro static, hand-written CSS, one small
script, no animation library, no third-party request, one filled
button style, strict CSP, the contact function and the workers.

All three routes answer the same brief (02-intake): say what MubinFlow
is, let a visitor find their sector, and take a new sector as one
entry.

## The idea each route acts out

**A. The Register.** MubinFlow as an index. The home page is a ruled
table of sectors: name, who it is for, status, an arrow. The first
screen is a very large statement above the table. Type does the work
of a picture (pattern 5).

**B. The Foundation (stack).** MubinFlow as a building: a foundation
slab (HR, pay, finance, sales and supply) with a tall block for each
sector standing on it. The diagram is the hero (pattern from Rasa).
The highlighter marks what is live. A new sector is a new block.

**C. The Doors.** MubinFlow as a lobby: a dark first screen with a
large door per sector, each with the product's screen behind it. The
product screen is the protagonist (the Linear tone).

## Layout, type, colour, motion, risk

### A. The Register

```
+--------------------------------------------------------------+
| MubinFlow   Sectors  Foundation  UAE  Questions   AR [Demo]  |
|                                                              |
|  One foundation.                                             |
|  A product for every sector.            (display 88px)       |
|--------------------------------------------------------------|
| 01 Insurance Broker   for brokerages           BUILT     ->  |
| 02 Marketing          for any UAE business     LAUNCHING ->  |
| 03 Legal              for law firms            PLANNED       |
| 04 More sectors       tell us yours            LATER     ->  |
+--------------------------------------------------------------+
```

- Type: Montserrat 600 at up to 5.5 rem; the table in 1.375 rem;
  tabular figures for the numbers. Arabic: Plex Sans Arabic, same
  scale reduced.
- Colour: paper ground; the status words on a highlighter mark when
  built; hairlines. Ink band for the foundation.
- Motion: the highlighter sweeps under the status word (180 ms); rows
  rise 6 px on load (transform and opacity).
- Risk: the fastest to build, the weakest image: nothing on screen
  shows the product or the idea "built on a base". It risks looking
  like a table of contents, the "default list" of the weak sites.
  On a phone it is a list of four rows: clear, but plain.

### B. The Foundation (chosen)

```
Desktop 1440
+----------------------------------------------------------------+
| MubinFlow   Sectors  Foundation  Built for the UAE  FAQ  AR [Demo]
|                                                                |
| One foundation.                +-------------------------------+
| A product for                  |  [Insurance] [Marketing] [Legal] [+]
| [every sector].                |  [  BUILT  ] [LAUNCHING] [ . . ] [. ]
| MubinFlow is the HR,           |  [  ink    ] [  white  ] [dashed][dashed]
| payroll ... On it we build     |  ==============================
| a product for each sector.     |  THE FOUNDATION  People Pay     |
| [Find your sector] [Book demo] |  Finance Sales and supply       |
+--------------------------------+-------------------------------+
Phone 390
 headline, lede, two actions, then the stack as four stacked
 blocks with the slab last, full width.
```

- Type: Montserrat 600, display from 2.5 rem to 5.25 rem (up from 4);
  status words in 0.75 rem caps with 0.08em tracking (Latin only);
  Arabic: Plex Sans Arabic 600, line height 1.3 on display, 1.8 on
  text, never letter-spaced.
- Colour: paper ground; the Insurance block is ink with paper text and
  a highlighter status chip; Marketing is white with an ink hairline
  and a highlighter-hatched chip (launching); Legal and "more" are
  dashed ink at 40% (an alpha of ink, not a new hue); the slab is ink
  at the bottom of the diagram with a hairline of `#aeb7c4`. The
  highlighter is used for exactly two things on the first screen: one
  phrase in the headline and the live-status marks. Icons stay ink
  (the 23 module icons keep their two-tone drawing; the yellow is
  reduced there to the single detail of each).
- Motion: on load the blocks rise 10 px and fade in, 60 ms apart,
  220 ms each (transform and opacity only); the highlighter sweeps
  across the headline phrase once (`transform: scaleX`, 500 ms).
  Reduced motion: both removed, end state shown. No looping motion,
  no scroll-driven animation, no library.
- Risks: (1) a diagram is more to get right at eight widths and in
  mirror; mitigated by building it as plain CSS grid blocks, not an
  image or SVG; (2) "coming" blocks next to "built" ones can read as
  promises; mitigated by the word and the dashed line and by no
  feature text on Legal; (3) the metaphor breaks if ten sectors
  arrive: on desktop the blocks wrap into rows of four, still on one
  slab, tested with ten entries in the unit test.

### C. The Doors

```
+----------------------------------------------------------------+
| ink first screen                                               |
|  MubinFlow: a product for each sector                          |
|  +-------------+ +-------------+ +----------+                  |
|  | screen      | | screen      | | Legal    |                  |
|  | Insurance   | | Marketing   | | planned  |                  |
|  +-------------+ +-------------+ +----------+                  |
+----------------------------------------------------------------+
```

- Type: same pair, headline 4 rem in paper on ink.
- Colour: an ink first screen with white panels; highlighter for
  status; screens in frames.
- Motion: doors slide 12 px on hover and focus.
- Risk: the first screen is dependent on screenshots, and there are
  none that can be shown for Insurance Broker or Marketing without
  breaking the truth rules (a client or demo name; no app screen
  exists for Marketing). It would borrow the HR screen as a
  stand-in: that is a lie by image. The phone first screen carries
  an image weight the live site does not have (the live site's phone
  load is 118 KB). Ruled out.

## The choice: B, the Foundation

Why, against the intake:

1. It is the only route that **shows** the owner's concept: the base,
   the products on it, and "more later" in one picture. A and C tell
   it in words or borrow a screen that does not belong.
2. It scales by data, not by redesign: the stack, the sector cards,
   the header menu and the footer read one list (`sectors.ts`). A new
   sector is one entry plus its two dictionary entries (a missing
   Arabic string is a compile error, a rule the site already has).
3. It passes the truth rules by construction: a sector with nothing
   to show is a dashed outline with a status word, never a mock
   screen.
4. It costs nothing in weight: CSS blocks, no image, no script. The
   phone first load stays near the live site's 118 KB, inside the
   500 KB budget.
5. It works on a phone as its own composition (stacked blocks, slab
   last), not a shrunk desktop, and in Arabic as a mirrored order
   with its own headline break.
6. It keeps the first designer's voice (exact, candid, unhurried),
   the highlighter as signature, and the two product moments.

Route A is kept as the **fallback** if the cold review reads the
diagram as decoration: its table is the sector list lower on the
page anyway ("Find your sector" section), so the fallback is a
change of the hero only.

Against the weak default (a gradient, a tilted screenshot, a vague
headline and three icon cards): none of the four is present.

## The chosen route's tokens

Existing tokens are kept (`src/styles/global.css`); additions are
marked **new** and are sizes, spaces and alphas, not hues.

| Token | Value | Use | State |
|---|---|---|---|
| `--ink` | `#10151c` | text, filled button, built block, slab | kept |
| `--paper` | `#f4f6f8` | page ground | kept |
| `--sheet` | `#ffffff` | cards, launching block | kept |
| `--text-2` / `--text-3` | `#434c59` / `#5b6471` | secondary / muted text | kept |
| `--surface-2` | `#e9edf1` | alternate band | kept |
| `--mark` | `#f7c948` | highlighter: one headline phrase, live status | kept; use reduced |
| `--on-ink-2` | `#aeb7c4` | text on ink | kept |
| `--dash` | ink at 40% | dashed outline of planned sectors | **new**, alpha of ink |
| `--rule` | ink at 12% | hairlines | kept |
| Font | Montserrat Variable 400 and 600; IBM Plex Sans Arabic 400 and 600; Plex Mono for file contents only | | kept |
| `--fs-display` | `clamp(2.5rem, 1.2rem + 5vw, 5.25rem)` | home H1 | **new** (was 4 rem max) |
| `--fs-kicker` | 0.75 rem, caps, 0.08 em, Latin only | status words, labels | **new** |
| Radius | 8 controls, 12 cards and blocks | | kept |
| Space | 4 px grid; section `clamp(56px, 7vw, 96px)` | | **new** (was 44 to 64) |
| Motion | 220 ms `cubic-bezier(.2,.8,.2,1)`, stagger 60 ms, 10 px rise; highlighter sweep 500 ms | | **new**, transform and opacity only |
| Buttons | one filled style; at most two filled in view | | kept |
| Focus | 2 px ink ring, 3 px offset, on a paper or white ground; on ink, paper | | kept |

State colours: none needed. "Built", "Launching", "Planned", "Later"
are told by word, fill and outline (filled ink, white with a
highlighter chip, dashed, dashed and lighter), never by colour alone.
Success and error states in the form keep the site's existing tints.
