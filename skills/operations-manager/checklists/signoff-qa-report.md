# Checklist: sign off a qa-report

A report that asserts without evidence is declined.

1. [ ] Scope lists every page, form, event and integration in the
       build.
2. [ ] Each test row has: step, expected, actual, evidence link, pass
       or fail, tester.
3. [ ] The tester is not the builder.
4. [ ] Devices and browsers named, including one low-end phone.
5. [ ] Each tracking event is shown firing in the destination, with
       the value.
6. [ ] Form tests include a bad input and a duplicate submission.
7. [ ] Link, redirect and 404 checks have a crawl output attached.
8. [ ] Speed results show before and after, with the test conditions.
9. [ ] Access: owners and second admins verified for hosting, domain,
       analytics, tag manager.
10. [ ] Every failure has an owner, a fix date and a retest result.
11. [ ] Open issues are rated; none that touches data, money or
        claims is open at sign-off.
