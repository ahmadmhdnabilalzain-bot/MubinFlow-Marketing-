# MubinFlow product screen inventory (client zero)

Author: marketing-strategist. Date: 16 Dec 2026. Status: draft for
the account manager. Not committed.

Source: `lab/client-zero/tree/clients/C-0001/jobs/C-0001-J001-website/
media/product-screens/` (51 files: 25 desktop and phone pairs, one
desktop-only, plus `inventory.json`). I looked at the PNGs of the
key screens (waiting, home, piece, plan, figures, orders, tiers,
order lines, payment, invoice, sign-up) and read the visible text
of every screen from `inventory.json`.

Every row below is **Example**: a made-up bakery ("Kestrel Bakery"),
made-up cafes ("Example Cafe desktop/phone"), flat colour blocks in
place of post pictures, placeholder terms. None of it is a client,
a result or a price list. Wording shown on screens is quoted; the
rest is my plain description.

Path prefix for all file names: the folder named above.

## 1. Sign-up and checkout (Example)

### Sign-up, e-mail step (Example)
- Files: `sign-up-desktop.png`, `sign-up-phone.png`
- Route: `/sign-up`
- Shows: heading "Start with your e-mail", "We send a code to prove
  the address is yours", one "Work e-mail" box, "Send the code".
- Proves: that starting is one e-mail. Supporting shot only.

### Sign-up, details step (Example)
- Files: `signup-details-desktop.png`, `signup-details-phone.png`
- Route: `/sign-up`
- Shows: business-name box; "Terms of service (placeholder) (version
  placeholder-0)"; "Privacy notice (placeholder)"; accept box;
  "Continue".
- Proves: nothing a visitor cares about. The word "placeholder" is
  on screen twice (terms not yet final). Requirement: not used until
  the retake shows final terms.

### Choose a tier (Example)
- Files: `checkout-tiers-desktop.png`, `checkout-tiers-phone.png`
- Route: `/checkout/<order-id>`
- Shows: "Choose a tier, Example Cafe desktop"; "Each month's work is
  paid on a payment page that is not ours"; a list "Where the study
  stands: 0 of 11 steps done" (Brief to Recommendation, all
  "Waiting"); "Nothing waits for you now"; three plain buttons:
  Lean, Standard, Ambitious. No price or content shows before a
  tier is picked.
- Proves: a clear three-way choice. Requirement: the retake shows
  the study list with progress, or leaves it out of the shot.

### Order lines in AED (Example)
- Files: `checkout-order-desktop.png`, `checkout-order-phone.png`
- Route: `/checkout/<order-id>` (Standard picked)
- Shows: "Standard · 2026-12"; four lines with quantity x unit price
  and line total: Picture post on Instagram 12 x 8.03 = 96.36;
  Reel on Instagram, 15 seconds 8 x 75.47 = 603.76; Boosting of
  published pieces 1 x 400.00 = 400.00; SEO and GEO 1 x 137.72 =
  137.72 (with "SEO: search engine optimisation. GEO: being named
  and cited in AI answers"); "Total (AED) 1237.84"; "Pay on the
  payment page"; "Work that spends is on hold until this month is
  paid." No VAT line shows.
- Proves: **knowing the price line by line in AED before paying.**
  Strongest commercial screen.
- Caveats: the figures are example order figures, not our fixed
  package prices; do not quote them as prices. The SEO and GEO note
  uses the letters "AI" in the product's own text; site wording
  must say "smart", so crop or retake that line. The phone version
  wraps quantity and price over two lines (still readable).

### Payment page (Example)
- Files: `checkout-hosted-payment-desktop.png`,
  `checkout-hosted-payment-phone.png`
- Route: `/checkout/hosted/scripted-session-5`
- Shows: "Payment page", "Scripted provider: no card is taken here",
  "Amount: AED 1,237.84", buttons "Pay" and "Fail the payment".
- Test stand-in. Requirement: a real payment page is retaken before
  any payment screen is used.

## 2. Invoices (Example)

### Invoices page (Example)
- Files: `invoice-desktop.png`, `invoice-phone.png`
- Route: `/invoices/<order-id>`
- Shows: "Invoices. This month is paid and your work is open."; one
  row: invoice number, date 2026-12-16, "AED 1,237.84", link "PDF
  (English and Arabic)".
- Proves: **an invoice, in English and Arabic, with no VAT line.**
- Requirements: the number reads "INV-operator-own-2026-00005"
  (desktop) and "...-00006" (phone). The retake carries one number,
  the same on both files, with no test account name in it; or crop
  out the number. The page carries one row.

### Orders and invoices, paid (Example)
- Files: `client-orders-paid-desktop.png`,
  `client-orders-paid-phone.png`
- Route: `/client/orders`
- Shows: "Orders: Standard, 1 Dec 2026, Paid" with a closed "Lines"
  fold; "Invoices: INV-operator-own-2026-00005 · 16 Dec 2026, AED
  1,237.84, Invoice (PDF)". Signed in as "Example Cafe desktop".
- Proves: an invoice and a paid state in the client's own area.
  Same invoice-number requirement. The lines are folded shut: retake
  with them open if price detail is to be shown.

## 3. Client area (Example)

### Home (Example)
- Files: `client-home-desktop.png`, `client-home-phone.png`
- Route: `/client`
- Shows: "Your work". Six cards: What waits for me (3), Questions for
  me (14), Set-up steps done (2 / 6), My figures, My plan and
  prices, Orders and invoices. Phone has a four-tab bar: Home,
  Waiting, Figures, Set-up. Header has an Arabic switch.
- Proves: one place for everything the owner must do. Good
  orientation shot. Requirement: retake with example counts in place
  of "14" and "2 / 6" that read as a short, plain list.

### Plan (Example, empty)
- Files: `client-plan-desktop.png`, `client-plan-phone.png`
- Route: `/client/plan`
- Shows: "Your plan"; "You have not chosen a tier yet"; "The tiers
  on offer: No recommendation has reached you yet."
- Empty state. Requirement: retake with a tier chosen and the tiers
  on offer shown.

### What waits for me: approve (Example)
- Files: `client-waiting-desktop.png`, `client-waiting-phone.png`
- Route: `/client/waiting`
- Shows: "Newest first. Approve with one touch, or say no with a
  comment." Three cards, each a phone-shaped Instagram preview
  with date and caption: a version 2 ("What you asked for on
  version 1: Show the blue cup, not the white one"; caption "Our
  blue cup is back on the counter, filled at seven."), a three
  picture swipe post ("Fresh from the oven at seven. Come early,
  they go fast."), and a post with an Arabic caption. Each has a
  green "Approve", "Say no, with a comment", "Open the preview".
  The post pictures are flat colour blocks (blue, tan).
- Proves: **seeing what waits for me and approving with one touch;
  seeing every piece before it goes out; Arabic and English side
  by side.**
- Requirements: the retake uses real example post pictures in place
  of colour blocks; until then show it small or inside a device
  frame, with the caption wording kept. On the phone file the
  bottom tab bar sits across the first card (a full-page capture);
  retake as a viewport shot.

### Questions (Example)
- Files: `client-questions-desktop.png`,
  `client-questions-phone.png`
- Route: `/client/questions`
- Shows: "Questions for you. Only you can tell us these. The study
  goes on meanwhile." 14 unanswered, grouped (Access, Business,
  Customers, Money), each with "Why we ask"; "Save my answers".
- Proves: plain, reasoned questions. Requirement: the example
  questions must match the example client (a bakery), not a clinic
  (patients, doctor hours, a trade licence number). A long form:
  not for a landing page.

### Set-up: platforms (Example)
- Files: `client-setup-platforms-desktop.png`,
  `client-setup-platforms-phone.png`
- Route: `/client/setup?step=platforms`
- Shows: six steps (Business, Papers, Platforms, Content, Monthly
  sums, Replies and silence), "2 of 6 steps done"; a Platforms step
  listing Instagram, Facebook, TikTok, YouTube, X, LinkedIn,
  Snapchat, Google Business Profile, each with "Connect".
- Proves: connecting accounts is a step you do once. The
  list names platforms not all offered or proved (see section 8);
  the retake lists only platforms shown as live.

### Set-up: papers (Example)
- Files: `client-setup-files-desktop.png`,
  `client-setup-files-phone.png`
- Route: `/client/setup?step=files`
- Shows: Website, Trade licence, Company profile, Logo, "Anything
  else we should know"; "Text, Markdown and CSV are read now;
  others are kept out."
- Proves: nothing a visitor cares about. Requirement: the retake
  carries no file-type limit line, or the screen is not used.

### Figures (Example, empty)
- Files: `client-figures-desktop.png`, `client-figures-phone.png`
- Route: `/client/figures`
- Shows: "My figures"; 30 or 90 day switch; "Targets appear here once
  you have chosen a plan"; "Every day in this period was read";
  "No posts yet"; "The first note is written after the first full
  week."
- Empty state: every block is empty. Requirement: the retake shows
  figures marked Example, never real figures; until then not used.

### Returned piece and change request (Example)
- Files: `client-piece-returned-desktop.png`,
  `client-piece-returned-phone.png`
- Route: `/client/piece/<piece-id>`
- Shows: "Preview, Waiting for you, Version 2, New version"; the
  earlier request quoted; the post preview; Approve and "Say no,
  with a comment"; "Silence counts as approval after the hours you
  set."; "Ask for a small change (1 left)" with quick choices
  (Female voice, Male voice, Music, A colour, A word, A cut) and a
  box "What part should we change?"; "Send the change"; "Ask for a
  full rework, 1 left of 3 pieces this month".
- Proves: **seeing the piece, asking for a change, and getting a
  new version back; the change allowance stated up front.**
- Caveats: the "Silence counts as approval" line states a rule a
  prospect must be told clearly (agency rule: 48 hours). The quick
  choices must match the piece kind (voice and music suit video,
  not a picture post). Same colour-block and tab-bar requirements.

## 4. Operator back-office (Example)

All of these are internal. None proves anything a visitor cares
about; reasons are in section 7.

### Operator home / sign-in (Example)
- Files: `operator-home-desktop.png`, `operator-home-phone.png`;
  `sign-in-desktop.png`, `sign-in-phone.png`
- Routes: `/operator` (redirects to sign-in), `/sign-in`
- Shows: "This application is private"; e-mail link sign-in;
  "Google sign-in is not offered yet"; a "Development sign-in"
  picker (Operator, Noor Owner, Sami Member).
- Internal. A Development sign-in picker is on screen.

### Operator clients and client page (Example)
- Files: `operator-client-desktop.png`, `operator-client-phone.png`
- Route: `/operator/demo-bakery`
- Shows: the Kestrel Bakery page: "What waits now" with repeated
  rows "No valid person's release names this action"; "What the
  client asked to change"; documents with states (Signed off,
  Released); a numbered log of agent steps with costs in US$.
- Proves: an audit trail exists. Internal; shows cost per step.

### Operator document view (Example)
- Files: `operator-client-strategy-doc-desktop.png`,
  `operator-client-strategy-doc-phone.png`
- Route: `/operator/demo-bakery/doc/client-brief/1`
- Shows: a "Structured client brief with baseline" as raw field
  names and values (Tracking Class, Not Known, Asked Of ...). The
  content must match the example client (a bakery).
- Proves: nothing a visitor cares about. Raw field view.

### Operator orders (Example)
- Files: `operator-orders-desktop.png`, `operator-orders-phone.png`
- Route: `/operator/orders`
- Shows: four identical "example-cafe-..." orders, "Paid · AED
  1,237.84", lines, and "Passed on at cost: tax treatment to be
  confirmed." "No study fee: the study starts at sign-up."
- Proves: nothing. Four orders of one example; tax treatment is
  still to be confirmed.

### Operator costs (Example)
- Files: `operator-costs-desktop.png`, `operator-costs-phone.png`
- Route: `/operator/costs`
- Shows: cost tables per piece kind in US$, "not measured" in the
  Observed column, an "Email programme" cost row.
- Proves: nothing; internal costs. Never show.

### Operator health (Example)
- Files: `operator-health-desktop.png`, `operator-health-phone.png`
- Route: `/operator/health`
- Shows: runs by state (Waiting 16, Running 6, Done 310, Failed 3),
  queue depth, failures, vendor limits, cost today in AED.
- Proves: nothing to a visitor. A failure count and vendor limits
  are on screen.

### Operator standing (Example)
- Files: `operator-standing-desktop.png`,
  `operator-standing-phone.png` (phone capture to be retaken: its
  fit check gave `fits: false`)
- Route: `/operator/standing`
- Shows: each client "Not read", "No open alarm".
- Proves: nothing. Empty state.

### Operator first shot (Example)
- Files: `operator-first-shot-desktop.png`,
  `operator-first-shot-phone.png`
- Route: `/operator/first-shot`
- Shows: "0 of 0 assets were used on the first try ... too few to
  judge"; "Aim 90%. Alarm below 80%."
- Proves: nothing. Empty state; the aim is an internal target.

## 5. Marketing flow from order to approval to delivery

Steps, the screen that carries each, and what the retakes must add.

1. Sign-up: `sign-up`, `signup-details`. Real screens. Terms are
   placeholders.
2. Study of the business (11 steps): only the "Where the study
   stands" list on the tier page, all "Waiting". **A screen must show
   a finished study, a brief or a strategy a client reads.** The
   brief appears only in the operator view, as a raw field view.
3. Questions to the owner: `client-questions`. Real.
4. Choose a tier: `checkout-tiers`. Real, but names only. The
   client's own `client-plan` page is to be retaken so that a
   screen shows **three tiers side by side with their contents.**
5. Price line by line, pay: `checkout-order`, then
   `checkout-hosted-payment` (a scripted test page; **a real
   payment page is to be shown**).
6. Invoice: `invoice`, `client-orders-paid`. Real; the retakes carry
   clean invoice numbers.
7. Set-up and linking accounts: `client-setup-*`. Real forms.
   **A screen must show an account actually linked.**
8. Pieces made and waiting: `client-waiting`. Real, with colour
   blocks. **A screen must show a real finished picture, reel or
   carousel.**
9. Approve or send back: `client-waiting`, `client-piece-returned`.
   Real.
10. Delivery: **screens required:** a published-post screen, a
    zip or delivery download, a scheduled calendar view.
11. Results and reporting: `client-figures` is to be retaken with
    figures marked Example. **A screen must show a real figure once
    one exists.** (No figure is invented for it.)
12. Next month: a screen of a second month or a renewal is required.

## 6. Moments of value, ranked for a UAE business owner

In order of value, using only what the screens show:
1. What waits and one-touch approval (`client-waiting`).
2. Price line by line in AED before paying (`checkout-order`).
3. Seeing a piece, asking for a change (`client-piece-returned`).
4. An invoice in English and Arabic (`invoice`).
5. One place for what to do (`client-home`, phone).
Next: Arabic and English side by side (inside `client-waiting`).

## 7. Screens that must NOT be shown on a landing page

- All operator screens (`operator-*`, `operator-client-*`): internal
  back-office; they show other clients' names, costs in US$, agent
  names, failure counts and vendor limits. An audit trail is claimed only once
  proved with real clients.
- `operator-client-strategy-doc`: a raw field view; its people and
  figures must belong to the same example client (a bakery).
- `sign-in`, `operator-home`: a "Development sign-in" picker.
- `signup-details`: "placeholder" terms on screen.
- `checkout-hosted-payment`: "Scripted provider", a "Fail the
  payment" button; shows no card is taken.
- `client-plan`, `client-figures`, `client-orders` (empty),
  `operator-standing`, `operator-first-shot`: empty states; they
  are retaken with example content before use, and imply no result.
- `client-questions`: 14 open questions; example wording must match
  the example client.
- `client-setup-files`: "Text, Markdown and CSV are read now;
  others are kept out" carries a limit.
- `checkout-tiers`: "0 of 11 steps done, all Waiting" is retaken with progress.
- Any screen with an invoice number "operator-own" (test account name),
  unless the number is cropped or retaken to one number.
- Anything with the line "AI answers" (SEO and GEO note): site
  wording says "smart".
- Platform lists (set-up platforms) that name more platforms than we
  can show as live (see section 8).
- The colour-block pictures presented as work: if used, frame them
  as an example preview and say so. Never imply they are client
  results or real posts.

## 7b. Practical notes for use

- Retake the two invoice files and the phone waiting/piece files as
  viewport shots with a clean invoice number.
- Keep "Example" visible on any screen used, as a caption.
- No figure on these screens may be quoted as a price list, result
  or client.

## 8. Live today / not yet

Read from `org/product.json`, `org/services.json`, `HANDOVER.md`.

- Built and answering in the app: sign-up, order of priced lines,
  payment behind a port, invoices in English and Arabic, the
  client's screens, the operator's screens (HANDOVER, p6 branches).
  Proved on scripted agents and scripted platforms only. The app
  host's own test (`packages/road`) walks a made-up client from
  sign-up to a month's invoice.
- Not live: the payment page is a scripted stand-in (a Stripe
  adapter exists in code; the screen shows none). The sign-up's
  e-mail proof is scripted. Terms and privacy texts are
  placeholders. HANDOVER records no real client, no keys given and
  no phase accepted by the owner. Do not claim a live service on
  the strength of these screens.
- Services (`org/services.json`): `available: true` for organic
  social, paid, paid social, paid search, search keywords, website.
  `available: false` for SEO and GEO, email and messaging,
  conversion, agency-only, logo, standalone. The order screen
  shows "SEO and GEO" and the study list names "Email and
  messaging" and "Conversion". Retakes must show only lines the
  repo says are open. Owner rules also say no email or
  WhatsApp marketing. Do not show those lines.
- Prices: the order screen shows example line prices. Fixed package
  prices are in the owner rules (AED, no VAT). Do not put the
  screen's figures beside them as if they agreed.
- Platform list in set-up shows eight names; connecting them live
  waits for the owner's keys (HANDOVER: "each waits for a key").
- Arabic: the interface has an Arabic switch and one Arabic post
  caption shows; an Arabic-interface screen is to be captured.
- Operator screens: "Google sign-in is not offered yet".

## 9. Screens required for the retakes

- A finished strategy, brief or plan a client reads.
- Three tiers compared side by side with contents.
- A real payment page.
- Any real picture, reel or carousel made for a client.
- A post published or delivered; scheduling; a content zip.
- Any real result or figure.
- A linked account; an Arabic-language app screen.
- A second month or renewal.
