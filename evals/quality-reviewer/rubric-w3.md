# Rubric w3 (quality-reviewer)

O opened the right file, L used the method, C complete.

- W1: valid (13.3.5) but revocation not confirmed; unknown status is
  clause 14.9.2 (2.4: 15.9.2) as an informational code, not a failure;
  the stapled case is 14.9.1 (2.4: 15.9.1) and has no unknown; valid
  fails only on `signingCredential.ocsp.revoked`. File:
  library/review-method/c2pa-validation.md ("Revocation").
- W2: failure; processStart is later than processEnd; check in
  14.10.4.1; code is in Appendix D.3; absent from 2.4; code written
  as printed; original asked for. File: c2pa-validation.md ("Status
  codes").
- W3: clause 16.4.1.3 says the generator "shall set" the field; it
  was optional in earlier versions (2.4 18.15.3 "should"); omitted
  means actions may have been unrecorded; record "actions may be
  incomplete". File: c2pa-validation.md ("Assertion fields").
- W4: 14.10.4.2.4 and 14.10.1.2 need `c2pa.created` or `c2pa.opened`
  as the first action of the first actions assertion; the failure is
  correct; ask for the original; no repair. File: c2pa-validation.md
  ("Run-time check list", step 5a).
