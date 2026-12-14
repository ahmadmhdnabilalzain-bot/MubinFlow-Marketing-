# Playbook: build a responsive family from a signed mark

Verified: 2026-12-14

Brief in: the signed mark and the decision data. Hand-in: the family
files, a step list, a ground table and the checks' output.

## Steps

1. Write the invariants once: stroke relation, corner radius,
   terminals, angles, colour roles
   ([a logo system](../../frameworks/logo-system.md)).
2. Choose the number of forms from the use list
   ([responsive families](responsive-families.md)): three, five or
   more.
3. Draw each step down as a redraw; write one line per step.
4. Build the ground table: for each ground, the named variant
   ([variants by background](variants-by-background.md)).
5. Run the checks: `logo-checks.mjs ladder` for each width in the
   use list; `contrast` for each variant and ground pair;
   `safezone` for app icons.
6. Build the sprite and the favicon set; read the dark-mode fill in a
   browser in both schemes.
7. Run the size test sheet on every form
   ([size test sheet](../../playbooks/size-test-sheet.md)).
8. Write the hand-over line for each form: name, width range, ground,
   file ([hand over](../../playbooks/hand-over.md)).

## Quality gate

- Every form has a step line; none is a scaled copy.
- Every ground has a variant that tests at 3:1 or more; failures are
  listed with the fix.
- The Arabic name appears in every form where a name appears, and the
  symbol-only form is flagged as used only after the primary is seen.
- The 66 dp zone check passes for the app icon.
- Dark mode was read in a browser, not assumed.
- File names carry the form; no file has an unnamed variant.
- No claim of registrability or of a reading by a person.

## Choosing

- Three forms: fits a small shop with a short name; fastest to
  maintain. Does not fit an app. Why not five: an unused form is
  upkeep.
- Five forms: fits most brands with a phone presence.
- Seven forms plus motion: fits a large brand with signage and
  video; cost and upkeep; the nearest alternative is five plus an
  animated file ([motion](../../frameworks/motion-hand-off.md)).

## Worked example (invented)

Najd Dates (a date seller in Dubai with three shops and an app).
Five forms: primary 300 px, stacked 160, compact 100, symbol 48,
optical small 24. Ground table: light full colour; dark reversed
#f2efe6 (15.56:1); photograph white one-colour; stamp black. Checks
run: ladder 24 returned optical-small; contrast green on #101820
1.47 so reversed required; safezone 60 dp inside. Sources S8203,
S8205.
