# Floor guidelines: automotive

Verified: 2026-12-17

Made by the floor-guidelines step from the floor study files, never by hand.
Written by claude-sonnet-5-5, checked by claude-opus-5-5 after 4 round(s) back.
A changed study file makes this stale: rerun the step. Study hash:
75e0efd2dd4a5b4b023878b9a86f16c3c9fe4430bf6cc95a5d0f41594ff41328

## Sector: automotive

- **auto-one-vehicle-block** (content): Each vehicle or offer is one block
  showing its name, its price or daily rate, and its range or year, in the same
  order on every block, with a clear action.
  Gate: picture. Sites: rivian.com, turo.com.

- **auto-search-first** (layout): On rental and used-stock sites the first
  screen is a search for where, from and until, with one button, and the page
  shows nothing above it but the header.
  Gate: page-capture. Sites: turo.com.

- **auto-card-year-rating-total** (content): Each rental or used-stock card
  shows the year, the rating, the daily price and the total price, in the same
  order on every card.
  Gate: page-capture. Sites: turo.com.

- **auto-offer-strip-end-date** (content): An offer strip sits above the header
  and states the end date of the offer. A site with no live offer shows no
  strip.
  Gate: page-capture. Sites: lucidmotors.com.

- **auto-from-price-monthly** (layout): Every vehicle card shows its price
  beside a monthly lease or daily figure, never a price alone.
  Gate: page-capture. Sites: lucidmotors.com, rivian.com, turo.com.

- **auto-action-colour-pair** (colour): One colour is used for the primary
  action across the whole site, and the second action is black or outlined.
  Gate: picture. Sites: rivian.com, turo.com.

- **auto-constant-two-actions** (interaction): Two actions stay constant on
  every vehicle screen, such as view stock and book a test drive, and they keep
  the same names and the same look.
  Gate: page-capture. Sites: lucidmotors.com, rivian.com.

- **auto-scroll-scene-stable** (motion): Scroll scenes and reveals keep layout
  shift at 0.01 or less through a scripted scroll on desktop.
  Gate: measure. Sites: rivian.com, lucidmotors.com.

- **auto-intent-chips** (navigation): Chips filter stock or rentals by intent,
  such as airport, monthly or delivered, and a compact search stays in the
  header while the page scrolls.
  Gate: page-capture. Sites: turo.com.
