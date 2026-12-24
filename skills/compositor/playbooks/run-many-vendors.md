# Playbook: running many vendors

> Advice only: not a service we sell.
> We use no outside vendor and no step waits for a person. Kept for
> tiering, money and package checks on our own shots.

Verified: 2026-12-11

## When to use

A film with many shots to composite (dozens to hundreds), more than
one desk vendor, a signed effects estimate and a fixed date. The
Compositor plans, prices against the estimate, issues one package,
checks every return and reports to the Creative Director. Read after
[brief the desk](brief-the-desk.md).

## Step 1: tier the shots and apply the ladder first

1. Count the shots and tier them: hero (full effects), mid
   (placement, repair, removal), background (clean-up). Write counts
   and per-shot hours as ranges [judgment]: hero 60 to 120 hours,
   mid 12 to 30, background 3 to 8.
2. Before accepting any quote, run the least-work ladder on every mid
   and background shot: a crop, a hold or another take; then a
   composite. Shots that fall to a crop or to no work come out of the
   quote. Count them.
3. Tier by what the work demands, not by the brief's label: a removal
   of something that rotates or reflects is hard. Scale hours by
   duration. Free rounds: one on a social piece (5ba), two on a
   website or logo (4qr), none after; hours are never the price (see
   [estimating a list of shots](brief-the-desk.md)).
4. Check each quote for sense: price per shot is quote / shots. If
   the background price per shot is more than half the mid price per
   shot, the background is over-priced for clean-up.

## Step 2: the money against the signed estimate

Nothing is spent past the signed estimate in the `generation-plan`.

1. Sum the quotes. Example: 120,000 + 90,000 + 52,000 = 262,000 USD
   against 240,000: over by 22,000, which is 22,000 / 240,000 = 9.17
   per cent. Method: sum, subtract the estimate, divide by it.
2. Do not sign. Ask for an amendment through the Creative Director and
   give options with numbers:
   - Approve 22,000 more: owner's decision.
   - Trim the mid vendor: 90,000 / 30 = 3,000 a shot; 22,000 / 3,000
     is 7.3, so 8 shots out saves 24,000: 238,000, 2,000 under.
   - Move shots down the ladder: 6 mid shots at 3,000 and 4
     background shots at 1,300 come out: 18,000 + 5,200 = 23,200
     saved, so 262,000 - 23,200 = 238,800, 1,200 under.
3. Money in whole USD micros in the pass: 240,000 USD is
   240000000000 micros.
4. A vendor that works outside the package (sRGB, 8-bit) is refused
   or re-priced for the work to bring it to the package.

## Step 3: one package for all ([vendor package](
../frameworks/vendor-package-form.md))

One colour pipeline, one naming scheme, one return note. ACEScg
working, 16-bit half-float EXR, alpha type stated, range, frame rate,
padding, naming of film, shot, task and version, and an HDR line
(transfer curve, primaries, peak, grade owner) or "none". Every
vendor signs the same page. Elements follow the [licensed-element log](
../frameworks/licensed-element-log.md).

## Step 4: the delivery matrix

List every delivery, the size, who composes it and its price. A
vertical cut is not a crop of a scope frame (a 9:16 window of 2048 x
858 is 483 px wide, enlarged 2.24 times); an LED wall of 7680 x 1080 is
four 16:9 panels and a ratio of 7.11 to 1. Each is its own composition
([crop arithmetic](../frameworks/crop-arithmetic-phone-footage.md)),
each a priced row with an owner. Social deliveries are at the network's
size; nothing above 1080p (1920 wide) and no 4K (5ay).

## Step 5: prove the path, then fan out

Week 0: one hero shot and one mid shot through the whole path with the
vendor concerned: package, return note, integrity check, review, the
measures, the credentials read. Fix the package from what it shows.
Only then release the rest.

## Step 6: the rhythm

- Dailies once a week per vendor; the integrity check comes first on
  each return (frame count, size, rate, colour, alpha, depth, naming).
- A third return of one shot stops the line.
- No cut is moved without the Film Editor.
- A week spare before delivery.
- For eight weeks: week 1 proof and package; weeks 2 to 6 dailies;
  week 7 last returns, masters, encodes; week 8 spare and delivery.
- Report to the Creative Director each week: shots returned, accepted,
  held; hours; money against the estimate.

## Step 7: counts and records

The pass counts add up to the shots in the film (done + held + changed
+ declined + no work = all). Credentials and label lists are kept per
vendor and shot; "Not known" until a verifier reads the file.

## Step 8: what goes to the Creative Director, in this order

1. The overrun and the options.
2. Any request that needs a ruling first (a likeness, a landmark, a
   mark).
3. A vendor outside the package.
4. The delivery matrix.

## Choosing

- One vendor: fits fewer than about a dozen shots in one style; one
  package, one return rhythm.
- Several vendors: fits a set that is large or split by kind of work;
  needs the package, the delivery matrix and the weekly rhythm above.
- Bench and person in the agency: fits mid shots after the ladder;
  cheaper than any quote when the hours are known.
- Near alternative: a single vendor for everything; right when the
  quotes are fair alone but sum over the estimate (step 2), since
  signing all of them is the failure the file warns of.

## Failure modes

- Signing all quotes because each is fair alone.
- Vendors "close enough" on colour space.
- A vertical and an LED version as crops.
- Starting all vendors before one shot has proved the path.

Worked example: [Mawj Air package](../examples/mawj-vendor-package.md).
