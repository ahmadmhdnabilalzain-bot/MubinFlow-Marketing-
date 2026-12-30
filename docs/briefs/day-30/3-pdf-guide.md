# The PDF guide for a client's own host (LEDGER 5ei)

Rule: "every website client gets the files and a PDF guide that covers every
common host, whatever host they name; we connect nothing." The client is
asked at delivery where they host it, and whether they have a website now.

Now the website zip holds guide pages (`apps/web/src/app/client/guides`,
the site's delivery code in `packages/marketing`, tools for the zip: find
them). Find what makes the zip and which guides exist already for each host.

Do:
- One PDF in the zip and on the client's delivery page, in the client's
  language (English and Arabic, right to left), made by code from the guide
  text that exists; the repository already makes PDFs: use that road.
- It covers every host the guides know, plus "any other host" (upload by
  file manager or FTP), the domain's records, how to check it is live, how
  to go back, who to write to. Plain words for somebody who never did this.
- The delivery step asks where they host and whether a website exists; the
  answer puts their host first, all others stay. No answer: still delivered.
- No password of a client is asked, nothing is connected. Name Cloudflare
  only as one host among others: the owner has not decided on it.
- Take out what the PDF replaces, and lines that promise we connect a host.
- Arabic lines: write them, and file them on the held list as the repository
  does with new Arabic.

Tests: the zip holds the PDF in both languages with every host; an order
whose client names an unknown host; one with no answer. Run a whole website
order by the stand-ins to its delivery (2-proof.md, "proof-website-order")
and open the PDF from the zip: look at pages as pictures and say what you
saw. File the run's output under `docs/verification/`.
