# Brief: everything that makes a design look cheap, forbidden in fact

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner, 24 December (LEDGER 5co): "you gotta make sure that the band list
includes every type of visual thing that will reflect poor design or cheap
design. So that the agent, no matter what, he will not touch it, and you
will make sure that it is really forbidden. It's not just text, he reads
it. So it's like a rule. Things to avoid, blacklist."

Two halves: the list is COMPLETE for what the eye sees, and work that does
one of them CANNOT go on.

## 1. The list: `clean-pool/websites/cheap-look.md`, at most 260 lines

`blacklist.md` (B1 to B55) covers all subjects; its Look part has thirteen
lines, too few. Write the whole visual list as C1, C2 ... under these heads,
one no to a line or two: **Never** what the eye sees, in words a person
could point at; **instead** what a master does; then `[code]`, `[eye]` or
`[both]` for how it is caught. Where a B line says it already, the C line
is finer and names it.

Heads, with what must at least be in them (the lead's own start; add):
- First screen: headline over a dark-washed photo; centred headline, small
  line, two buttons; split half text half picture; badge or pill above the
  headline; a row of three numbers; "scroll" mouse icon; nothing of the
  business seen.
- Layout: everything centred; every section same height and padding; three
  or four equal cards; zigzag rows; bento boxes as decoration; boxes in
  boxes; edges that do not line up; uneven gaps; one lonely thing in a
  large empty field; crammed screens; a last row with one orphan card.
- Type: too many sizes or weights; thin grey text; headline too small for
  its screen, or wrapped to one word a line; all capitals in long text;
  loose capitals, tight body; default fonts; fake bold or italic; widows;
  text over a busy picture; gradient, outlined or shadowed words.
- Colour: more than one accent; saturated purple, blue, teal glow; rainbow
  gradients; pure black on pure white; muddy near-equals; a colour with no
  source in the brand; gold used as "luxury".
- Surface and light: glass blur as decoration; glow round cards and
  buttons; the same rounded corner and shadow on all; heavy or coloured
  shadows; bevels; borders on everything; light falling from two sides; a
  cut-out with no contact shadow; noise or grain to hide emptiness.
- Pictures: stock look (handshake, laptop team, smiling call centre); a
  picture that fits any firm; plastic skin, wrong hands, melted letters;
  stretched, soft or badly cut pictures; mixed grades side by side; food,
  rooms or goods that look rendered; the skyline as a stand-in for "UAE";
  a phone floating at an angle; a flat screenshot in a box.
- 3D: primitive shapes; floating blobs, rings, glass knots; toy plastic
  material; no floor, no shadow; objects turning for no reason; low detail
  close up; a model that is not the client's thing.
- Drawn things: icons of mixed weight; emoji; icon in a tinted square;
  line drawings of people; waves and shapes between sections; dot grids,
  mesh lines, particles, stars as a background; arrows and squiggles.
- Movement: one fade-up on everything; bounce, spin, wobble, pulse; text
  typed letter by letter without a reason; marquee of logos or words;
  tilt on every card; counters running up; carousels that move alone;
  everything moving at once; jumps, stutter, late pictures; a custom
  pointer that lags; movement that stops the hand.
- Components: tabs, accordions and price tables as shipped by a library;
  a wall of badges; star rows; quote cards with round faces; a logo strip
  in grey; sticky bars that cover; a chat bubble; default form fields.
- Words as they look: slogans that fit any firm; three-word commands;
  headings with one coloured word on every section; title case everywhere.
- Phone: the desktop squeezed; five buttons stacked; text on picture that
  cannot be read; the main thing cut away; the menu as a plain list on
  white; rich part dropped and nothing put in its place.
- Arabic: Latin font fallback; letters joined wrongly or spaced; line too
  tight; layout not mirrored; arrows pointing the wrong way; mixed digits;
  English and Arabic of different weight side by side.
- The whole: could belong to any other firm by changing the logo; looks
  like an app dashboard; looks like a theme shop; one good first screen
  and then plain sections; two parts that seem made by different people.

Sources, in this order: his words in `LEDGER.md` (each thing he rejected,
with its number); his two lists `docs/standards/app-look-owner.md`, `-2.md`;
`docs/standards/ui-bans.md`, `-2`, `-3`, `-judge` and `tools/lib/ui-bans*`;
`tools/lib/card-ban*`; `org/effects-verdicts.json`; the "Not ours" parts of
the cases; the installed design skills (`vectorlab-ux-skills:anti-slop` and
the like: material to weigh). The old pool may be used here: he allows it
("you can inject"). No website is visited.

HOLD EVERY LINE AGAINST THE CASES (`claude/w-clean-pool-a` to `-f`): a no
that a master's site does well is worded too broadly. Say when it is cheap
and when it is not (example: one coloured word can be good once; on each
heading it is cheap). Never a no that forbids being bold, rich or dark.

## 2. The block

1. `[code]` lines: measured on the RENDERED page (desktop 1440 and 1920,
   phone 390, English and Arabic) and on the concept's plan. Reuse
   `tools/lib/ui-bans*.mjs` and `card-ban*.mjs`; add only what is missing;
   one table line to check, so that a C line without its check fails.
2. `[eye]` lines: a reviewer that did not make the work gets the picture
   (concept) or full-page stills and the moments of movement (page), the
   whole list and two or three case sheets, and must answer EVERY line:
   clear, or broken with where on the picture. An answer that skips a
   line, or says "clear" for a line without having the picture for it, is
   refused and asked again.
3. One broken line stops the piece, whatever its score. It goes back to the
   maker with the line, the place and the "instead". No seat, setting or
   flag lets it pass; no "minor"; the client never sees it. After two paid
   makes it is not made a third time (4bn): the piece is thought out anew
   from its reason, and the state says so.
4. The same block stands before: a concept picture is paid for (its plan
   and prompt), a concept is shown, a page is joined to a site, a site is
   handed over. Find any road round it and close it.
5. The maker gets the list whole before it starts, not only the reviewer.

## 3. Proof

- `[code]`: for each line a small page that breaks it and one that does
  not: caught, and not caught.
- `[eye]`: without a paid picture. Use pictures we already hold: the ones
  he rejected (find them through the ledger, 5cf, 5ck, the opening) and
  the sheets of ten cases. The rejected ones must be stopped with the right
  lines; the cases must not be, save for their own "Not ours" lines. Claude
  only, `claude-sonnet-5-6` or the seat's own model, at most 14 calls,
  estimate first, count after in `spend/`.
- File all in `docs/verification/clean-pool/cheap/`.

NOTHING IS GENERATED, by anybody.

## Beside you

`claude/w-clean-pool-door` makes the website seats read only the clean pool
and shows them the sheets: put your list where that door serves it whole
(`clean-pool/websites/*.md`) and do not touch the door. Keep your changes to
the runner small and in one place.

## Checks, branch, report

Your tests, the tests of each file you change, `node tools/check-lines.mjs`,
`node tools/check-names.mjs`, typecheck of each package you touch. NOT the
whole suite. British spelling, lines at most 80, no em dash, UAE only, no
client names. Branch `claude/w-clean-pool-cheap`, push only there, often, no
pull request. Push the list FIRST and send its hash: the lead reads it
whole before the block is finished; go on meanwhile. Report in ten lines to
the lead (session_013JoX2gufpA9B8Vif9hnGGA).
