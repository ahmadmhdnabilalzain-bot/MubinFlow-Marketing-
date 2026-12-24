# Prompts and overlays

Verified: 2026-12-11.

Use when a client asks for a pop-up, slide-in, sticky bar, exit
prompt or banner, or when an audit finds one already on the page.
Not for consent banners, which belong to
[compliance](../../compliance/SKILL.md), or push permission, which is
in [app-marketing](../../app-marketing/SKILL.md). For the button
itself see [calls to action](calls-to-action.md); for tricks that
trap people see [offers and dark patterns](offers-and-dark-patterns.md).

## The decision

An overlay is a last resort for a page that already has a clear
route. Run the audit first; add an overlay only if all three hold:

1. The first screen already shows promise, proof and one action
   ([message match](message-match-and-first-screen.md)).
2. The overlay offers something the visitor has not been offered:
   a time-limited slot, a price list, a booking route, a reminder.
   An overlay that repeats the header button adds nothing.
3. The client can serve what it promises: a "reply in minutes" slide-in
   with nobody on WhatsApp after 18:00 turns a lead into a complaint.

If one fails, fix the page and do not add the overlay. [judgment]

## Pick the trigger by intent

- **On entry (0 to 5 seconds)**: do not use on a first visit. The
  visitor has not read the page, and a full-screen overlay blocks the
  content a search engine is judging. [S117][judgment]
- **After scrolling about half the page, or about 30 seconds on a
  long page**: fits a content download or a newsletter ask. The
  visitor has shown interest. [judgment]
- **On a click**: the best trigger. The visitor chose it: a "Get the
  price list" button that opens a short form, a "Book" button that
  opens a calendar. Prefer it for anything that asks for data.
  [judgment]
- **Exit intent on desktop**: the cursor leaves toward the tab bar.
  Use only for a fallback offer (callback, saved quote). It cannot
  work on a phone, where there is no cursor; on mobile use a scroll-up
  or a back-button prompt, and test that it does not trap the back
  button. [judgment]
- **After the second page, or a return visit**: for a repeat visitor
  who has not acted; show the booking or WhatsApp route, not a
  discount. [judgment]

## Format by job

- **Small banner or sticky bar**: for an announcement, a Ramadan hours
  change, a delivery cut-off. Never over the first screen: it sits in
  the page flow or clear of headline and main action. Takes a small
  fraction of the screen, so content stays readable. Google's guidance
  prefers small banners to full-page interstitials. [S117]
- **Slide-in from a corner**: for a soft ask after engagement
  (newsletter, WhatsApp channel). It must not cover the sticky call
  or WhatsApp bar.
- **Centred modal**: only for something the visitor asked for (a form
  after a click) or something mandatory such as an age gate. Mandatory
  gates are exempt from Google's interstitial guidance, but overlay the
  content instead of redirecting to another page. [S117]
- **Full-screen takeover**: do not use on phones for promotion.
  Google lists obscuring the entire page and redirecting for consent
  or input as the mistakes to avoid. [S117]

## Rules for every overlay

1. **Close control**: visible, at least 48 CSS px, in the top corner,
   and a tap outside also closes it. An Arabic page mirrors the layout,
   so the close sits on the left. Test it by tapping with a thumb.
   [judgment]
2. **Escape and keyboard**: Esc closes it, focus moves into it when it
   opens and returns to the trigger on close
   ([accessibility](accessibility-for-conversion.md)).
3. **Decline wording**: plain and neutral: "Not now". Never shame the
   decline ("No, I do not want to save"). See the dark patterns file.
4. **Frequency**: show an overlay at most once per session. After a
   close, wait at least 7 days; after a conversion, never. Store the
   choice in a cookie that respects the consent state
   ([session replay and privacy](session-replay-and-privacy.md)).
   [judgment]
5. **One overlay at a time**: never stack a prompt over the consent
   banner, the WhatsApp bubble or a chat widget. Where two exist,
   keep the consent banner first and hold the prompt until it is
   answered. Screenshot at 360 px width to check. [judgment]
6. **Exclude the pages that carry the sale**: checkout, the booking
   form, the thank-you page and any page the client's team sends by
   WhatsApp. Exclude people who have just clicked an ad for this
   offer, whose message you want to keep matched.
7. **Language**: show the overlay in the page's language, with Arabic
   text as real DOM text and a right-to-left layout, not an image.
8. **Targeting by device**: write a separate phone rule. A desktop
   overlay scaled down is the usual cause of a blocked phone page.

## Copy that earns the interruption

- Headline names the gain in the visitor's words: "Get the
  price list on WhatsApp" beats "Join our newsletter". [judgment]
- Ask for the least data that does the job: a phone number for
  WhatsApp, or an email for a PDF; never both and a name too
  ([form design evidence](form-design-evidence.md)).
- Say what happens next and when: "We message once, today".

## Measure

Count four things per overlay and compare them with and without it:

- **Show rate**: overlay views over page views for the audience.
- **Take rate**: conversions over overlay views. A high rate on a
  discount can still lose margin; read it with lead quality.
- **Damage**: change in the page's own conversion rate, bounce and
  scroll depth for people who saw it. A rise in take rate with a fall
  in page conversion means the overlay moved people, not added them.
- **Closure speed**: the share closed in under 2 seconds. A high share
  means the trigger fires before the visitor has read anything.

Test it as a split with the overlay on and off, and judge on the
conversion that counts for the business, using the sample and stop
rules in [test statistics](test-statistics.md). On a low-traffic page
use the [low-traffic playbook](../playbooks/low-traffic-pages.md)
instead. A common failure is an overlay provider's own report, which
counts its own conversions and ignores damage elsewhere; use the
client's analytics. [judgment]

## UAE notes

- A Ramadan or Eid hours banner suits a small bar; keep it on for the
  dates, then remove it. A stale banner reads as neglect. [judgment]
- Phone-first traffic means most prompts will show on a 360 to 430 px
  screen. Design for it first.
- Where the offer is a regulated service, such as a clinic, do not
  use a price-led overlay; see the compliance pack for advertising
  limits. Guidance for marketers, not legal advice; check the primary source and
  note the date read before acting.

## Google's interstitial rules, re-read 2026-12-14 [S15713]

- Intrusive interstitials and dialogs obstruct content, usually for
  promotion; they can make it hard for search engines to understand the
  page and can cost search performance [S15713].
- Prefer a small banner to a full-page overlay, including for app install
  prompts; use the browser's own banner where one exists [S15713].
- Mistakes to avoid: obscuring the whole page; redirecting the visitor to
  a separate page to give consent or data [S15713].
- Mandatory interstitials (an age gate) are exempt, but overlay the
  content, never redirect all URLs to one gate page, and let Googlebot
  fetch gated content as verified [S15713].
- The page was last updated 2025-12-10 [S15713]; reread before advising.

## Choosing

- Announcement (Ramadan hours, cut-off date): sticky bar. Does not fit:
  a modal, which blocks the page for a notice.
- Data ask after interest (price list, quote): a click-opened form, not an
  automatic modal. Near alternative: an inline form block.
- Cookie or consent notice: a banner that leaves content readable, with
  equal-weight accept and refuse as the compliance pack decides.
- Mobile visitor: no exit-intent; use a scroll-up bar if anything.
- A service page under 1,000 visits a month: no overlay test; a fixed
  call-to-action on the contact route.

## More traps

- A close button too small to tap (under 44 px on a phone; see
  [accessibility](accessibility-for-conversion.md)).
- Overlay shown again on every page after dismissal: store the choice.
- Testing an overlay on conversion only: also read bounce, speed and
  complaints.

## When the standard move is wrong

- A site with under about 1,000 monthly visitors to the page cannot
  read an overlay test. Do not run one; use a fixed prompt on the
  contact route. [judgment]
- A newsletter pop-up on a service site that sells by WhatsApp usually
  collects emails nobody answers. Prompt the WhatsApp route instead.
- If the audit shows a fault in the page (slow, unclear, no proof), an
  overlay hides the fault in the metrics and does not remove it.

Method after the open marketing skills collection [S118]; wording,
numbers and UAE judgement are ours.
