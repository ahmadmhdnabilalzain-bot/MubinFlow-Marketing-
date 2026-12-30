# The PDF set-up guide (LEDGER 5ei): runs of 30 December 2026

Stand-ins only: no model call, no paid call, nothing sent or published.
`ANTHROPIC_BASE_URL` pointed at a closed local port throughout.

## A whole website order to delivery, English and Arabic

`vitest run -c vitest.journeys.config.ts tests/journeys/website-launch*`,
sign-up to the zip and the 30-day window. These are the two "matches at
once" cases of `proof-website-order`; its four refusal cases were not run.

- English: 2 of 2 tests passed. Arabic: 2 of 2 passed, on the final guide
  code.
- Each zip passed `unzip -tq` and holds `guide/website-guide-en.pdf` and
  `guide/website-guide-ar.pdf`, 9 pages each.
- The client had answered "no host yet": page 1 says so.
- Every page as pictures: `order-en-pages.png`, `order-ar-pages.png`.

## What was seen on the pages

- English: title, the "Your host" box, contents, every host, registrars,
  DNS records, HTTPS, the live check, how to go back, who to write to.
  Nothing cut off or overlapping.
- Arabic: right to left and complete. Sections whose Arabic waits for the
  check (cPanel, any other host, how to go back, the host box, contents
  heading, who to write to) show in English.
- Found and mended here: Arabic section names in the held contents list
  came out in the wrong word order.

## The delivery step's own run

```
=== unknown-host: delivered by marketingDeliverZip ===
No errors detected in compressed data of
  /tmp/scenario-guide-2DdGow/unknown-host.zip.
unknown-host: website-guide-ar.pdf, website-guide-en.pdf
  guide/website-guide-en.pdf: 9 pages, title "Put your website online: start
    here", names Netlify true, cPanel true, "Zed Cloud" true
  guide/website-guide-ar.pdf: 9 pages, title "انشر موقعك الإلكتروني: ابدأ من
    هنا", names Netlify true, cPanel true, "Zed Cloud" true
=== no-answer: delivered by marketingDeliverZip ===
No errors detected in compressed data of
  /tmp/scenario-guide-2DdGow/no-answer.zip.
no-answer: website-guide-ar.pdf, website-guide-en.pdf
  guide/website-guide-en.pdf: 9 pages, title "Put your website online: start
    here", names Netlify true, cPanel true, "Zed Cloud" false
  guide/website-guide-ar.pdf: 9 pages, title "انشر موقعك الإلكتروني: ابدأ من
    هنا", names Netlify true, cPanel true, "Zed Cloud" false
=== the same build with every Arabic line written ===
No errors detected in compressed data of /tmp/scenario-guide-2DdGow/arabic.zip.
arabic: website-guide-ar.pdf, website-guide-en.pdf
  guide/website-guide-en.pdf: 9 pages, title "Put your website online: start
    here", names Netlify true, cPanel true, "Zed Cloud" true
  guide/website-guide-ar.pdf: 9 pages, title "انشر موقعك الإلكتروني: ابدأ من
    هنا", names Netlify true, cPanel true, "Zed Cloud" true
READY_DIRS /tmp/scenario-guide-2DdGow
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

## The job page

`apps/web/tests/job-guide.test.ts` calls the route: 401 signed out, 404
before delivery and while unpaid, then the PDF in both languages; with a
named host ("Zed Cloud") the PDF names it. The Arabic phone screen of the
job page was checked by `tests/e2e/arabic-screens`.
