# Playbook: make the email signature

Verified: 2026-12-14 (Gmail and Microsoft help pages, the Exchange
Online parameter page and the Can I email data read today).

## Trigger

The kit list has an email signature, for one person or a template for
staff. The client pastes it into their own mail app; we never hold their
mailbox.

## Inputs

Data sheet rows, identity files, the legal footer text supplied by the
client or its lawyer, the mail apps the client uses.

## Steps

0. Client check: for every mail app the client names, read its row in
   [email client feature data](../library/m7/email-client-feature-data.md)
   for each feature the layout uses (table, img, dir, text-align,
   max-width, background, colour scheme, SVG, base64) and write its
   letter and test date on the sheet [S40000]. A client the file
   does not name, or "no data", is tested, not assumed. Done when
   every app has a row.
1. Choose the layout: a table layout with inline CSS, 600 px maximum
   width, text for every contact line [judgment]. Never one image of the
   whole signature. Done when each contact is selectable text.
2. The logo: a hosted image with alt text and a fixed width and height.
   Where the client has no host, say so and give a small inline-safe
   option; hosted images can be blocked until the reader allows them.
   Done when the signature reads fully with images off.
3. Where the client chose Arabic, its block in its own table with `dir="rtl"`
   and the Arabic font
   stack; the Latin block keeps `ltr`. Done when each block renders in
   its direction in all three apps below. Use the wrapper and the
   client table in [support tables](
   ../library/m7/email-client-support-tables.md): `dir` on the table,
   its cells and each Latin run; `dir="ltr"` on the English block;
   `right`, never `end`. Worked case: Gmail on a phone flipped the
   English block of a bilingual signature because the mail held
   Arabic [S34408]; `dir="ltr"` on that table stopped it.
4. Size: Gmail allows up to 10,000 characters in a signature [S1]; stay
   far under, near 10 KB of HTML [judgment]. Done when the file size is
   recorded.
5. Colours: a dark-mode check, in this order. (a) Ask which mail apps
   the staff use. (b) If any are Gmail, Outlook Windows or Yahoo,
   they ignore the media query, so ship one PNG that holds on both
   grounds (plate or keyline) and no swapped image [S38304]. (c) Only
   if every app reads the query (Apple Mail, Samsung, Outlook macOS,
   web, iOS, Android from 2023-03) add a hidden dark image shown in
   the query. (d) Set `color` and a background together on each cell.
   Done when both modes are screenshot-checked. Worked case: see the
   dark-mode section of the support tables.
5a. Roaming: if the client is on Microsoft 365, ask whether a signature
   vendor or the tenant manages signatures. If so, the roaming switch
   is set first (see [roaming and central signatures](
   ../library/m7/email-signature-clients.md)); a pasted template
   otherwise roams with the mailbox. Done when the choice is on the
   sheet [S38300][S38301].
6. Disclaimers and legal footers: the client or its lawyer supplies the
   text; place it, never write it. Done when the footer is `confirmed by
   client`.
7. No tracking pixels and no tracked links: every link goes to its
   plain address. Done when the links are checked as plain.
8. Render the HTML and check the layout in code; we send no test mail.
   Ask the client to send one to their own address in the apps they
   use and report. Done when the render is on file and each app is
   marked seen by the client or "not checked in that app".
9. Deliver the HTML file with an install guide per mail app. Done when
   the guide is delivered; the client confirms the paste in the app.

## Decision points

- Client wants a banner or promotion in the signature: allowed as a
  separate swap-in block, with a link they own, and cleared as a claim.
- Staff want different phone lines: one template, fields from the sheet.
- Outlook strips CSS: keep the layout tables and inline styles; do not
  rely on external style sheets.

## Quality gate

Text is real text; links work and go where the sheet says; both
directions render; no unconfirmed licence or TRN line; under size.

## Output

HTML signature, install guides, test screenshots, in `design-deliverable`.

## Failure modes

- An all-image signature, unreadable for screen readers and blocked.
- Broken Arabic order in Outlook because direction was set only in CSS.
- A hosted logo that disappears when the client's site is redesigned.

## Effort

Half a day for the template; minutes per extra person.

## Choosing

- HTML table signature with text contacts: any mail app. Misfit: a
  client who wants one flattened image; refuse, it is unreadable
  with images off.
- Hosted logo: a firm with a stable site. Misfit: a firm about to
  redesign its site; the logo vanishes then.
- Banner block: a campaign, as a swap-in. Misfit: a permanent layout.
- Outlook-safe inline styles: always. Misfit: none.

## What the client must give

- Per signature: name, title, one direct phone, email on the client's
  own domain, website.
- The confirmed logo files from the logo designer.
- The mail apps in use (step 0), and whether Microsoft 365 manages
  signatures centrally (step 5a).
- The legal footer text, from the client or its lawyer, if they want
  one (step 6).
- A banner link, only if the client chooses a banner block.

## Sourced figures and traps

- Gmail: up to 10,000 characters in a signature, and an image counts
  toward the limit, read today [S1]. The page does not say whether
  markup counts; treat it as counting [unverified], so a table layout
  with inline CSS may reach it sooner than the visible text suggests.
- The 600 px width and the 10 KB target are [judgment]: no mail
  vendor publishes a signature width. Outlook for Windows draws mail
  with Word's engine, so test there first [S17202].
- Trap: a signature pasted into Gmail settings is stored as the
  client's own copy; later changes to our file do not reach it.
