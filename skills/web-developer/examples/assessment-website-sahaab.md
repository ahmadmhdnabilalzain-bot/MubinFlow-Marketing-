# The client's website, assessed from outside (`assessment-website`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `web-developer`
- Status: signed off
- Built from: `client-brief` v1
- Sign-off: `operations-manager`, 2026-12-06

## Looked at
- Home page on desktop. Where: sahaab.example. How: seen. When:
  2026-12-06 09:10.
- Home page on mobile. Where: sahaab.example. How: seen. When:
  2026-12-06 09:11.
- Booking page on mobile. Where: sahaab.example/book/. How: seen. When:
  2026-12-06 09:14.
- Robots file. Where: sahaab.example/robots.txt. How: read. When:
  2026-12-06 09:16.
- Sitemap. Where: sahaab.example/sitemap.xml. How: read. When:
  2026-12-06 09:16.
- Platform and tags in use. Where: intake. How: given. When: 2026-12-02.

## Coverage

- home: read 1 of 1
- service: read 6 of 6
- about: read 1 of 1
- contact: read 1 of 1
- guide: read 2 of 2

## Findings
- F1 (observed, high): the booking page is heavy on a phone. Evidence:
  the booking look: 2.6 MB, of which hero 1.9 MB, fonts 180 KB, a chat
  widget 160 KB.
- F2 (observed, high): one lab look gives a late largest paint and a
  shifting layout. Evidence: the booking look: 4.6 s and shift 0.18,
  one look, throttled phone profile.
- F3 (observed, medium): the site has one language; the page says
  `lang` en, `dir` ltr and links no Arabic version. Evidence: the home
  and booking looks, facts and links.
- F4 (observed, medium): the booking page offers a phone number and a
  WhatsApp link and no form. Evidence: the booking look, forms none,
  links two.
- F5 (observed, low): a sitemap and a robots file exist; the sitemap
  lists no Arabic pages. Evidence: the robots and sitemap reads.
- F6 (inferred, high): conversion tracking probably counts page views
  only. Evidence: intake says so; no event can be seen from outside.
  Rule: a tag that reports page views alone cannot tell a booking from
  a visit; whether it is so needs tag access.
- F7 (observed, medium): the chat widget sits above the booking button
  on a small screen. Evidence: the booking look, mobile picture, second
  screen.

## Opportunities
- O1 (small, after-connection): resize the hero picture, serve it in a
  modern format, load it first and the widget last. Because: F1, F2.
  Effect: the page opens sooner and holds still on a phone. Needs: edit
  access to the theme or media library.
- O2 (medium, after-connection): count a booking as an event: a call
  tap, a WhatsApp tap, a thank-you view. Because: F4, F6. Effect: each
  booking becomes countable, so paid work can be judged. Needs: tag
  manager and analytics access, and the consent text.
- O3 (small, after-connection): move the widget so it never covers the
  booking button; keep one way to book above the fold. Because: F4, F7.
  Effect: the next step is plain on the first screen. Needs: theme
  access.
- O4 (small, needs-client): add the Arabic booking page to the sitemap
  when it exists. Because: F3, F5. Effect: Arabic visitors can be found
  and counted. Needs: the Arabic page from the copy and Arabic makers.

## Not assessed
- Field speed for real visitors: needs the client's search console or
  analytics; one lab look is not the site's speed.
- Whether any tag fires once, or after consent: needs tag access.
- Whether the phone and WhatsApp links are answered in time: needs the
  clinic's own record.
- Backups, hosting limits, who owns the domain and the hosting
  account: the client is asked who holds them.
- Anything behind a login, including a booking system, if any.

## Do not
- Do not rebuild the site first. The slow, unmeasured booking page is
  the cost; a new theme cures neither on its own.
- Do not add a plugin to fix the widget; remove or move it.
- Do not change the live theme before a restore point exists.

## Top three
- O1, O2, O3.

## Open items
- Ask who owns the domain and the hosting account. Owner:
  `account-manager`. Due: 2026-12-08.
- Confirm whether a booking system sits behind the page. Owner:
  `account-manager`. Due: 2026-12-08.

## Hand-off
- `operations-manager`: signed; nothing further.
- `account-manager`: take it into the recommendation, by 2026-12-07.
- `marketing-strategist`: read it into the win plan, by 2026-12-07.
