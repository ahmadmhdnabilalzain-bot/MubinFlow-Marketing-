# Framework: menus and price lists

Verified: 2026-12-14

## When to use

Restaurants, cafes, hotels, caterers and shops with a printed or
digital list of items and prices. Claims and wording follow the
[hospitality sector](../../frameworks/sector-hospitality.md) and
[halal and municipality claims][halal].

[halal]: ../../frameworks/halal-and-municipality-claims.md

## Rule: scan, order, then price

1. Order by how guests order: starters, mains, sides, desserts,
   drinks; or by time of day. Done when a guest finds a category in
   under five seconds in a trial by two different model readers
   [judgment].
2. Item = name, one line of description, price. Price in a right-hand
   column or after the name; Arabic menus put price on the left of
   the line in right-to-left setting [judgment]. Keep currency
   once in the heading, not on every line [judgment].
3. Calories: Dubai Municipality's guide puts "Calories" or "Cal" next
   to the name or price, in a font size no smaller than the name or
   price; a statement of the daily allowance on the menu; and an
   availability line; the establishment's own data decides the
   figures [S7900]. Abu Dhabi calorie rules are separate [judgment];
   ask the client which emirate's authority applies.
4. The designer sets, never calculates: figures come from the
   client's nutritional analysis, rounded as that guide says.
5. Exempt items in the guide (daily specials, custom orders, buffet,
   alcohol) may be left out; the client chooses [S7900].

Run here: `doc-checks.mjs dv 410` gave 21 per cent of 2,000 kcal; the
guide's own example is 600 kcal = 30 per cent [S7900].

## Starting points [judgment]

- Body 9 to 10.5 pt, name bold, description regular; item spacing
  at least 1 line; 2 columns on A4, 1 on A5.
- Contrast: gold on white fails for small text; run `doc-checks.mjs
  contrast #b08d57 #ffffff` = 3.09, below 4.5 [S7905].
- Candlelit venues: darker paper, light text, 7:1 or better.
- Allergen marks as icons plus a legend, from the client's allergen
  matrix (no designer guesses).
- Wipe-clean stock or laminate for tables; menu inserts for changes.

## When to depart

- Fine dining: fewer words, no price column; still show prices as
  the client decides.
- A food truck or cafe board: 12 items maximum, 24 pt names for
  reading at 2 m.
- A delivery app menu: follow the app's image and character limits
  (see [platform specs](../../../platform-specs/SKILL.md)).

## Trap

A menu that is final in the designer's file but reprinted with an
old price. Version the file by date; the client signs each print.

## Choosing

- Prices change weekly: a fixed cover plus inserts. Not a fully
  printed book.
- Many dietary and calorie fields: a table-style layout, two
  columns. Not centred poetic lines: columns misalign.
- A hotel with many outlets: one system, one grid, per-outlet colour.
  Not a new design for each.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

"Marsa Grill" (invented), Dubai: 38 items. A4 two-column menu, calories
in the Cal column in the same size as the price, the guide's two
statements at the foot of page one, daily specials on a separate insert
(exempt, as the guide lists) [S7900]. Gold type replaced by dark
green after the contrast run.
