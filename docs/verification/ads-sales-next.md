# Paid ads: what matching goals would need (not built)

The ads form refuses a goal a platform cannot run, before payment. The
next step, for the owner to decide, is sales and lead goals that count
on the client's own pixel. Read from Zernio's pages on 2026-12-25
(docs.zernio.com/platforms/<name>-ads/create-ads):

- Snapchat: goal `conversions` with a Snap Pixel, a web address and one
  event (purchase, add to cart, sign up or page view).
- LinkedIn: goal `conversions` with a web address and conversion rules
  (the connection needs the `rw_conversions` permission);
  `lead_generation` with a lead form made first.
- Reddit: goals `conversions` and `lead_generation` need a pixel that
  has already received the event.
- Meta: sales needs the client's pixel and the event to count.

Each needs those answers on the form, checked before payment, and a
writer that sends them. No goal is turned into another.
