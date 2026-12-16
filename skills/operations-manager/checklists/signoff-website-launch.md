# Checklist: sign off a website-launch

For a whole site in English and Arabic. Evidence is a link, a log or a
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
       verdicts, sign-off, rounds, time and cost, the order file
       version read, and no open blocking point.
2. [ ] No step is `held`; the step costs are summed and set against
       the accepted quote (from the account manager).
3. [ ] English and Arabic editions both present; Arabic is Modern
       Standard Arabic; the machine check (`packages/arabic-check`) and
       the reader panel (`packages/reader-panel`) passed, results attached.
4. [ ] Old-address map tested on a sample; permanent redirects, no
       chains; kept at least a year. A new site with no old addresses:
       written "none", confirmed by the account manager.
5. [ ] No staging link, test content or `noindex` on live pages;
       staging closed.
6. [ ] Sitemap lists both editions; `hreflang` pairs and `x-default`
       present on each page.
7. [ ] Certificate owner and renewal date; HSTS on; policy header in
       report-only or enforced as the web developer and the client's
       authorised user agreed; the HSTS preload decision is recorded.
8. [ ] Consent notice and privacy link where needed; no tag before
       consent where required; what was checked is written down.
9. [ ] Each form delivers within a minute in both languages and
       confirms; each event fires once, seen in the destination. Tested
       with a test inbox and test data: no real person is contacted.
10. [ ] Backup made; rollback rehearsed; owner and second admin for
        domain, hosting, certificate and tags, in one register with no
        passwords.
11. [ ] Watch plan with names for week one; `held: no field data`
        written; 28-day review dated.
12. [ ] Note says "ready for the client's approval", not "released".
        On a decline: "declined, not ready for the client's approval"; the
        record's verdict is changes-asked or rejected.
13. [ ] The `qa-report` and every build round's reviews are attached;
        the business read and the client's concept approval are on file.
14. [ ] Open items table: failed and UNKNOWN rows by number, owner and
        resubmission date; no date is invented.
