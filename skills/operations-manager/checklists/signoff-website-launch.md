# Checklist: sign off a website-launch

For a whole site, in each order language. Evidence is a link, a log or a
screenshot. A fail is a row under Open items with owner and date; the
launch is returned. The steps are in
[website launch sign-off](../playbooks/website-launch-signoff.md).

Marks: ticked (evidence given), failed (a defect seen), or UNKNOWN
(nothing to look at yet, or no access). UNKNOWN is never accepted: it
returns the launch, with the input that would settle it. Before row 1,
a pre-gate: with no built site, no `qa-report` or no step records
submitted, decline at once and say what is missing. Samples: row 4 every
old address up to 50, else 50 chosen across page types; row 9 every
form and every event, in both languages.

1. [ ] Every step of the order has a record: producer, reviewer
       verdicts, sign-off, rounds, time and cost.
2. [ ] No step is `held`; cost is shown against the price paid.
3. [ ] Every language the client chose is present, none added (5bf);
       Arabic is MSA unless a dialect was asked; machine check and reader
       panel passed.
4. [ ] Old-address map tested on a sample; permanent redirects, no
       chains; kept at least a year.
5. [ ] No staging link, test content or `noindex` on live pages;
       staging closed.
6. [ ] Sitemap lists every edition; `hreflang` pairs and `x-default`
       present on each page.
7. [ ] Certificate owner and renewal date; HSTS on; policy header in
       report-only or enforced as agreed.
8. [ ] Consent notice and privacy link where needed; no tag before
       consent where required; what was checked is written down.
9. [ ] Each form delivers within a minute in both languages and
       confirms; each event fires once, seen in the destination.
10. [ ] Backup made; rollback rehearsed; the client owns domain, hosting,
        certificate and tags (we host nothing), each with a second admin.
11. [ ] Week-one notes for the client (we keep no watch); `held: no field
        data` written.
12. [ ] Note says "ready for the client's approval", not "released".
13. [ ] The `qa-report` and every build round's reviews are attached;
        the business read and the client's concept approval are on file.
14. [ ] Open items table: failed and UNKNOWN rows by number, owner and
        resubmission date; no date is invented.
