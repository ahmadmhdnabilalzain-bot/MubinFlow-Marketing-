# Playbook: other companies' marks on a page ("works with" strips)

Use when a page or a screen shows the logo of a platform, a payment
provider, a booking tool, a social network or any other company that
is not the client: a "works with" strip, a connected-accounts list,
an "accepted here" row, a footer row of channels. Not for the
client's own logo (see the logo pack) and not for a client's customers
shown as proof (that needs their written permission, see section 5).

Trigger: a brief or a design that places any third-party mark.
Inputs: the list of marks and what the client really does with each
one, the client's own accounts, the page's ground colour.
Output: a mark file for each name in the client's own assets folder,
a record of where each came from, the strip itself, alt text.

Steps that read this file: the website maker (placing marks), the
compliance reviewer (the wording and the record), and the UI-ban gate
(which fails a drawn illustration, so a mark is a file, see 3).

Verified: 2026-12-21. Source: an open-licence catalogue of brand marks
(MIT, a licence for its code only), listed in
`docs/plan/repo-survey-2.md`; written in our words. This is working
practice, not legal advice, and claims no approval from any company.

## 1. What a mark is, and what a catalogue licence is not

A catalogue of logos may carry an open licence for its own code and
listings, yet the marks belong to their owners and each owner sets the
rules for using them. Some collections carry their own terms: one
well-known set of cloud icons is distributed unmodified only. So the
catalogue licence never settles the question. The owner's own brand
page does, and the maker records it.

## 2. The rules

1. **Official and unmodified.** Take the mark from the company's own
   brand or press page. Never redraw it, crop it, tilt it, recolour
   it outside the variants the company offers, or add effects.
2. **Use the variant the company offers for the ground:** full colour,
   single colour, light or dark, mark only or with the name. A single
   colour strip is one ink from the page, with the same variant for
   every name so the strip reads as one row.
3. **Same visual weight.** Set every mark to the same height (24 to
   32 px on a phone, up to 40 px on desktop) and check the optical
   weight by eye; a thin wordmark may need a larger box than a bold
   square mark. Keep the company's clear space around each mark.
4. **Say only what is true.** "Works with", "Connect your" and
   "Pay with" are statements of function. "Partner", "official",
   "certified", "approved by" and "recommended by" need the company's
   written permission and are never used without it. A mark beside
   a claim must not make the claim larger than the fact.
5. **Only marks the client really uses.** A mark for a platform the
   client has no account on, or a service they do not offer, is a false
   impression and fails.
6. **No rival's mark** on a page that sells against that rival, and no
   mark of a company the client is in dispute with.
7. **Alt text names the company** ("Instagram"), and a strip is a list
   so a screen reader says how many. A mark that is a link names where
   it goes.
8. **Wording of the strip is ours:** the lead-in line is the client's
   own words in the language of the page, in Arabic as well when the
   page has an Arabic version; marks themselves are never translated.

## 3. How a mark is placed

- A mark is a file the page loads (an image element or a CSS image),
  not drawn in the page. The UI bans fail a drawn illustration over
  28 px, and a copied path is that. A mark at 28 px or less inline is
  the only inline exception.
- The file sits in the client's own assets folder, so the page never
  loads a mark from another company's server or from a content
  network we do not control (speed, privacy, and a link that can
  break).
- Keep a record beside the file: the company, the address of its brand
  page, the date it was read, the variant, and the rule it gave about
  space and colour. A mark with no record is removed at review.
- Do not copy marks in bulk from a catalogue or build a library of
  them. Fetch the few the order needs, from the company's own page.

## 4. Marks in the connected-accounts screen of the app

The screen that lists a client's social, store and mail accounts uses
the same rules: the official variant, one height, alt text, a record.
The words under a mark say what the connection does ("Posts to your
page"), never that the company endorses us.

## 5. Not covered here

- A customer's logo shown as proof is shown only with that customer's
  written permission, and the order records it (the compliance pack
  covers comparative claims and endorsements).
- A "trusted by" strip with no named customers is not used.
- A mark in an advertisement follows that platform's ad policy, which
  the ads pack and the compliance pack hold.

## 6. Done when

Every mark on the page has a file, a record and a variant; each name
is a true statement of what the client does; no mark loads from
another host; the UI-ban check passes; a reviewer has looked at the
strip at phone width and at desktop width and named the one mark that
looks heaviest or lightest.
