# Example: Sahaab clinic site, UAT cases and live checks

Verified: 2026-12-13

Invented client: Sahaab Clinic, a four-room clinic. A new five-page
site, English and Arabic, with an appointment form. Built with
[website delivery](website-delivery.md). Health claims are checked
against the regulator's wording before any page goes to UAT
([compliance](../../../compliance/SKILL.md)).

## UAT cases (extract, 12 of 18)

1. Open the home page on phone, English; reach "Book" in two taps.
   Expected: the form opens.
2. Switch to Arabic from the menu; text runs right to left, the form
   labels are Arabic.
3. Submit the form with a missing phone number. Expected: a clear
   message in the language of the page; nothing sent.
4. Submit a valid form. Expected: thank-you page; email to the front
   desk within a minute; the tag "booking_submitted" fires once.
5. Open each page in Arabic and read the doctor names against the
   signed list.
6. Check the opening hours on every page equal the front-desk sheet.
7. Open the old address of the dental page; it lands on the new one.
8. Check the map pin and the phone link on a phone.
9. Tab through the form with the keyboard; focus is visible.
10. Zoom the page to 200 per cent; nothing is cut off.
11. Open the privacy page; the contact email is the clinic's.
12. Check every health claim against the approved list; none is
    added.

Exit: no blocker, no fault on cases 1 to 4, signed by the office
manager and the lead doctor.

## Live checks within an hour of switch

Form received at the front desk; tag seen in the tool's real-time
view; redirects tested from a list of nine; sitemap live; staging
still blocked. Speed read after 28 days of real visits against the
2.5 s and 200 ms targets at the 75th percentile [S6509]; none on day one.

## Rollback

Numbered steps in the hand-over guide, run by the client's
administrator: point the domain back to the old server (time-to-live
was lowered 48 hours earlier). The PM confirms the old site loads,
announces internally and logs it in the issue log.

Guidance for planning, not legal advice.
