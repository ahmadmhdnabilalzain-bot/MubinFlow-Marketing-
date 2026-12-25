# Email client rendering: what each client will draw

Verified: 2026-12-14

HTML email is not web HTML. Each client strips, rewrites or ignores part
of what you send. A senior builds to the weakest client the audience
really uses and tests the rest.

## When to use, and when not

Use before choosing a layout, and again when a design asks for flex,
grid, video, web fonts or animation. Do not copy the table into a
client promise: support moves. Re-run the check below at each build.

## The support table (run here)

Source: the caniemail data file, last_update_date 2026-09-16, read
2026-12-14 [S6104][S41000], through a short script that takes the newest
test value per client, letters as caniemail spells them. y = supported,
a = partly, n = not, u = unknown, - = untested.
GW Gmail web, Gi Gmail iOS, Ga Gmail Android, Ow Outlook for Windows
(desktop), Om Windows Mail, Oc Outlook.com, Ox Outlook macOS,
Ai Apple Mail iOS, Sa Samsung Email.

| feature | GW | Gi | Ga | Ow | Om | Oc | Ox | Ai | Sa |
|---|---|---|---|---|---|---|---|---|---|
| display:flex | y | a | a | n | n | y | y | y | y |
| display:grid | y | a | a | n | n | y | y | y | y |
| position | n | n | n | n | n | a | a | a | a |
| background-image | y | y | y | n | n | y | y | y | y |
| border-radius | y | y | y | n | n | y | y | y | y |
| max-width | y | y | y | a | a | y | y | y | y |
| padding | y | y | y | a | a | y | y | y | y |
| rem units | y | y | y | n | n | y | y | y | y |
| CSS variables | n | n | n | n | n | n | n | y | y |
| gap | a | a | a | n | n | a | a | y | y |
| linear-gradient | y | y | a | n | n | n | n | y | a |
| dir attribute | y | y | y | a | a | y | y | y | y |
| lang attribute | y | y | y | y | y | y | y | y | y |
| role attribute | y | y | y | y | n | y | y | y | y |
| aria-label | y | y | y | y | n | y | y | y | y |
| video | n | n | n | n | n | n | y | a | a |
| srcset | n | n | n | n | n | n | n | y | y |
| GIF | y | y | y | a | y | y | y | y | y |
| WebP | a | a | a | n | y | y | y | y | y |
| SVG image | a | a | a | y | y | y | y | y | y |
| dark-mode media query | n | n | n | n | n | y | y | y | y |

Read it as a rule set: Outlook for Windows draws with a word-processor
engine, so it ignores flex, grid, rounded corners and CSS background
images. Gmail does not take media-query dark mode. Video and srcset
work in almost nothing but Apple's clients and Samsung Email (video also
in Outlook macOS).

## Rules: rule, start, depart, trap

1. **Table layout is the floor.** Start: nested tables for structure,
   inline CSS for style, a fixed 600 px wrapper with `max-width`. Depart
   when the audience log shows no Outlook for Windows: then a hybrid
   with flex is allowed. Trap: a grid that looks perfect in Apple Mail
   and stacks as one column in Outlook.
2. **Every effect gets a fallback.** A background image needs a solid
   `bgcolor` behind it; a button's rounded corner may square off, so the
   label must still read. Trap: white text on an image that does not load.
3. **Images carry no sentence the reader needs.** Many clients block
   images first. Start: the offer, date and action in live text. Trap:
   a banner that holds the whole offer as one picture.
4. **Test on named clients, not "mobile".** Start: Gmail web, Gmail
   iOS and Android, Outlook for Windows, Outlook.com, Apple Mail iOS.
   Add the clients the client's own send log shows above 5 per cent.
   Paid preview farms (Litmus, Email on Acid) need the managing-director agent;
   without
   them test with real inboxes on two phones and run the build through
   the check script in this pack.
5. **Say what you did not test.** The build sheet lists tested and
   untested clients, dated.

## Choosing

- **Single-column table layout** fits any audience with Outlook for
  Windows (B2B, government, finance); it is not wasted on consumers,
  but it limits columns to two on desktop only.
- **Hybrid layout (tables plus fluid divs)** fits a consumer list read
  on phones; not a list of company staff on managed desktops.
- **Flex or grid layout** fits only a send where the log shows no
  Outlook for Windows and no Gmail app share above 20 per cent [judgment];
  not a
  newsletter to a mixed list, because Gmail's apps draw it partly.
- **Plain text style** fits a founder note or a service message; not
  a catalogue.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Tested clients named and dated; each effect has a fallback; the offer
and action are live text; the check script passes; untested clients
listed.

Rendering depth for Arabic: [RTL build](rtl-email-build.md). Build
tool: [MJML](mjml-build.md).
