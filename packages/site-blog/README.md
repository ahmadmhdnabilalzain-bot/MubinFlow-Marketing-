# @payroll/marketing-site-blog

A client's blog, from a draft to a built page (unit rv-site-blog; closes
website row wix.cap39). It sits beside `packages/site-deploy` and sends
nothing live by itself.

| Step | Code |
| --- | --- |
| draft a post (English or Modern Standard Arabic, UAE) | `post.ts` |
| show the client the page, approve, send back | `review.ts` |
| pages: post, list, right to left for Arabic | `render.ts` |
| Atom feed and its check | `feed.ts` |
| the files to send, kept with the whole site | `plan.ts` |
| publish through the site deploy | `publish.ts` |

Rules held in code, each with a test:

- The client sees the page and approves the hash of exactly those
  words. Only the client owner approves; an edit voids the approval.
- A post without a valid approval is never planned; one such post stops
  the whole publish before any request leaves.
- Publishing is `goLive` of the site deploy: its ten pre-launch checks,
  the client owner's release of this plan's hash, the smoke test and the
  rollback. The plan carries the whole site, so a full-deployment host
  keeps the rest of it.
- Arabic pages are `lang="ar-AE" dir="rtl"` on page and body, and on
  each list item; a page that is not is refused (`rtlProblems`).
- Client text is escaped, direction overrides and control characters
  are refused. No price is held (4ro).

Live proof: `docs/verification/rv-site-blog.txt`, from
`scripts/proof.ts`.
