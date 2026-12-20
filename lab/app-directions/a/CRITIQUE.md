# Self-critique: direction A against Linear, Stripe and ChatGPT

## How the comparison was made

- In-session only, outside git. No reference capture is filed here.
- Linear and Stripe: their public product pages at 390 px and 1440 px.
  These show the product (Linear's issue view, Stripe's checkout), not a
  signed-in session. ChatGPT's public page was stopped by a human check, so
  the chat comparison rests on what I know of the app, not on a capture.
  Treat the chat column below as an informed opinion, not evidence.
- What is filed: this critique, the audits, and a same-size sheet of our own
  home and chat screens (`shots/sheet-home-chat.png`).

## First version versus the bar (what I found, then fixed)

1. Fell short: Four type families (serif, sans, mono, Arabic) and 14 sizes.
   Reference: All three use one family and a short scale. Fix: One pair (Plex
   Sans and Plex Arabic), six sizes, audited on every screen.
2. Fell short: Glow, grain, pointer light and a spinning orbit: effect over
   information. Reference: Linear is calm; Stripe uses one gradient. Fix:
   Removed all decoration. One accent. Depth by three elevations.
3. Fell short: Gold glow, serif italics and a second hue inside the UI.
   Reference: One accent. Fix: Accent only; danger red only for errors.
4. Fell short: Motion up to 2.2 s, looping pulses and a hold-to-confirm.
   Reference: 150 to 250 ms, ease-out. Fix: All transitions 150 to 250 ms.
   Confirmation is a sheet. Loops only while waiting.
5. Fell short: Chips, toggles and tabs at 28 to 36 px. Reference: 44 px
   minimum. Fix: Every control 44 px or more, audited.
6. Fell short: Dividers and mixed-font lines left boxes 1 px off the grid.
   Reference: Stripe aligns to a 4 px grid. Fix: Dividers as inset shadow, one
   font per text block; box heights audited.
7. Fell short: Dark only. Reference: Linear and Stripe ship light and dark.
   Fix: Both themes, AA body contrast audited in both.
8. Fell short: Five screens, happy path only. Reference: Real products design
   the failures. Fix: Payment, progress, approval, delivery and support added;
   every screen has loading, empty, error and offline.
9. Fell short: Primary actions at the bottom of long pages. Reference: Thumb
   reach. Fix: Sticky action bar on phone: pick, pay, approve, approve all.
10. Fell short: The page scrolled sideways when the step bar centred itself.
   Reference: Nothing scrolls sideways. Fix: Centre inside the bar only, never
   the page.
11. Fell short: RTL partly mirrored. Reference: A true mirror. Fix: Logical
   CSS, flipped icons, Eastern numerals, right-start scrollers.
12. Fell short: Payment result hidden under the summary on phone. Reference:
   Stripe shows the result first. Fix: The result sits above the summary on
   phone.
13. Fell short: Chat composer was a one-line field. Reference: ChatGPT grows
   the field. Fix: Composer grows to five lines; Enter sends.
14. Fell short: Confirmation sheet could lose focus. Reference: Native sheets
   trap focus. Fix: Focus is trapped and Escape closes.

## Where we still fall short (honest list)

Home versus Linear and Stripe
- Linear packs far more per screen and rewards keyboard use (command bar,
  shortcuts). We have neither; the client app is deliberately simpler.
- Our concept thumbnails and the website preview are placeholder art.
  Stripe's product shots are the real product. This is the biggest visible
  gap and it closes only with real work from the studio.
- The team grid and the studio floor overlap in meaning on phone.

Chat versus ChatGPT
- No message actions (copy, react, long-press), no attachment preview, no
  voice note, no scroll-to-latest button, no unread divider.
- Replies appear whole, not streamed. Typing dots are the only cue.
- Quick replies are static; in the real app they come from the thread.

Payment versus Stripe
- We hand off to hosted Stripe Checkout, so the card form is theirs. We do
  not design receipts, invoices or saved cards. No price is shown, by
  decision; the skeleton stands where the figure goes.

Across the system
- Icons are one stroke set at one weight, but I drew them by hand. A
  production icon font such as SF Symbols or Lucide would be sharper.
- Tested in one browser engine only. No real phone and no screen reader
  (VoiceOver, TalkBack) pass yet.
- Arabic was checked by eye and by layout rules, not by a native editor.
- The AA contrast audit skips text over gradients and photos; the home
  "needs you" card has a soft gradient and was checked by eye.
- Shimmer, busy bar and typing dots loop while waiting. They are
  functional, but strict reading of "no loops" would remove them.

## Checks that run (all in `audit.mjs`, result in `audit-report.txt`)

Sideways scroll, 44 px targets, six type sizes, 4 px box heights, AA
contrast, icon size and stroke. Run on every screen and every state, in
dark and light, in English and Arabic, on phone and desktop.

## Judge-and-fix loop

1. Built the system, shot every screen, viewed each in EN, AR, phone and
   desktop.
2. Wrote the audit to catch what the eye misses; fixed what it found
   (grid heights, a sideways scroll, a class clash that broke the spine).
3. Rebuilt the states sheet and looked again; found the payment result
   hidden on phone and the sideways scroll in the delivery iframe; fixed.
4. Re-ran the audit until clean. The remaining list above is what I would
   still not defend to Apple's design team without more work.
