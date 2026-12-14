# Playbook: variants, resizes and Arabic and English versions at scale

Verified: 2026-12-10

## Trigger

A brief wants many versions of one idea: ad variants for Meta, Google or
TikTok, sizes for each placement, and an Arabic and an English version.
The variant strategy (which two things to test) is the performance team's
and the Creative Director's (`video-production`, `performance-creative.md`);
you make the assets cheaply, true and traceable.

## Inputs

The accepted anchor (still or film), the variant matrix from the brief, the
placement list from `platform-specs`, the Arabic and English copy from the
Copywriter and Arabic Editor, the reserve.

## Choosing

- First wave of 3 to 5 variants on two real axes; the rest only after
  the first wave is accepted and read.
- Reframe or outpaint to a new ratio: where the subject survives;
  re-make from the anchor only when crop and extend fail the accept rows.
- Language versions: Arabic and English laid by the renderer, not drawn.
Near alternative: cosmetic copies (colour or crop alone); not allowed,
they test nothing.

## Steps

1. Fix the anchor first. One accepted anchor per concept; nothing varies
   until it is accepted. Done when the anchor id is in every variant row.
2. Write the matrix: each variant differs from the anchor on two real
   axes (for example the hook and the offer, or the setting and the
   persona), never colour or crop alone; a cosmetic copy tests nothing
   (`performance-creative.md`). Done when each row names its two axes.
3. Cap the count by money, not ambition. Variants per anchor = the reserve
   divided by the per-variant estimate from the host, minus a 15 per cent
   hold [judgment]. Size the first wave at 3 to 5 variants; the rest only
   after the first wave is accepted and read [S32].
4. Name every asset the same way: `client-concept-anchorid-axisA-axisB-
   lang-ratio-v01`. The name carries the anchor, the axes, the language and
   the ratio, so a result in a platform report maps back to the row.
5. Give each variant a cost line: its estimate, its attempts (1 or 2), and
   its stop. A variant over its cap is dropped, not rescued.
6. Generate the base ratio once, then resize that same piece
   (`LEDGER.md` 4df): reframe the film with the host's Reframe where the
   subject survives; for a still, crop where the key area survives, or
   extend with the host's Outpaint to the new ratio [S31]. Never crop a
   face or a product label. A re-make at the new ratio from the same
   anchor is the stated fall-back, used only when crop and extend fail
   the placement's accept rows; the plan names it and its cost. Test
   that the key area still sits in each placement's safe zone
   (`platform-specs`).
7. Language is a separate asset, not a swap. Arabic is right-to-left: the
   layout, the clean area and the voice change. The model never draws the Arabic
   lettering; the Graphic Designer or editor places it. For voice, make the
   Arabic voice-over its own asset, paced 2.5 to 3 words a second, and re-run
   lip sync per language (the host's dubbing lists Arabic `ara`; its quality is
   not proven here) [S31][S23]. The Arabic passes the attested-usage voice step.
8. Run a sample check, not a skim. Check 100 per cent of anchors, and a
   named sample of the variants (at least one in five, and every one that
   carries a person, a product label or a price). Done when the sheet shows
   which variants were looked at by whom.
9. Write the disclosure and consent line once per anchor and carry it to
   every child; a variant of a real person's likeness needs the same
   consent id (`people-and-consent.md`).
10. Hand the set to the reviewer as a table: asset name, axes, language,
    ratio, estimate, accept rows by reference to the anchor's rows.

## Decision points

- Ad Multiplier on the host regenerates a hook or a call to action on a
  source ad [S31]. Use it for a hook swap on an accepted film; the rest
  of the film is kept as is. It is a paid step the plan must declare.
- Two languages and four ratios is eight assets, not two; the estimate
  says eight.

## Quality gate

Every variant has two named axes, a cost cap, a name that parses, and a
checked sample; Arabic copy has passed the Arabic Editor.

## Worked example: Rimal Roastery, Ramadan box

Anchor: the accepted 9:16 still of the box. Matrix: hook (gift vs
suhoor ritual) by offer (free delivery vs free scoop) is four variants;
two languages make eight; one extra ratio (1:1) for the feed makes
sixteen stills. At an estimate of USD 0.40 a still the set costs
USD 6.40 before a 15 per cent hold; against a USD 9.00 reserve the
first wave is four stills, and the rest wait for the first reads.
(Estimates are placeholders; the host quotes the real figure.)

## Failure modes

- Eight variants that differ only in colour.
- Cropping a product label to fit a ratio; re-making every ratio as a
  new generation.
- Machine-written Arabic on the image.
- No name rule, so a report cannot be matched to an asset.

## Effort

An hour to plan; generation time follows the queue.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
