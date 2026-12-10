# 06. Terms and the procurement answers (screen: terms)

Producer: operations-manager (security answers) with the managing
director (the person who signs). Shape: `security-questionnaire-answers`
(an artifact outside the client screens). Rehearsal. Answered by the
rule in the pack: state what exists, claim no certification, a person
signs. Nothing here says the agency is certified, audited or compliant.

## The terms screen

What the product has: a click-through "accept the terms of service".

What this buyer needs first (a global franchisor's procurement):
a signed master services agreement and a data processing addendum, the
insurance certificates, a signed conflict-of-interest and anti-bribery
declaration, and payment terms of 60 days. A click on a screen does not
meet that. Until a person at the operator negotiates and signs those
documents, the buyer cannot accept the terms on the screen.

Blocked by: contract paper, insurance, a signing person (the managing
director's own sign-off) and a lawyer's review of the buyer's template.
No agent writes or signs a contract.

## Answers to the buyer's twenty questions (draft v1, not signed)

Key: Yes = exists with evidence; Partly = exists in part, stated;
Not in place = does not exist, with the plan.

1. Where is data stored? Partly. The product's records and files sit in
   a PostgreSQL store built in the repository (host-pg). The production
   region and provider (the account holds Supabase, Vercel and
   Cloudflare) are not yet chosen. Not known: region. Decision: owner.
2. Who can read it, how is access logged? Partly. Each client has an
   append-only audit trail in the store (who, what, when, tamper check).
   Operator staff access roles are not yet defined in a written policy.
3. Subprocessors and model providers? Yes, listed, with a caution. The
   model provider for the agents, the picture, film and voice providers
   (named in the pack's register), the relays on the agency's own
   Cloudflare account, hosting and email providers. The register must be
   re-read on the date it is sent; provider pages change.
4. Is client data used to train models? Partly. The provider terms the
   pack read on 2026-12-10 say API data is not used for training by
   default [unverified for each vendor, re-read before signing]. The
   agency adds no training of its own.
5. Encryption at rest and in transit? Partly. Connection secrets are
   encrypted in the product's own store (one connector shows AES-256
   in its README). Transport is TLS. Disk encryption belongs to the
   hosting provider and is not yet confirmed. Backups and restore
   times: not in place (no written restore test).
6. Breach notice within 24 hours? Partly. The incident playbook sets a
   notice step. A 24-hour promise needs a named on-call person; today
   there is none. Not in place until the operator names one.
7. ISO 27001 or SOC 2 Type II? Not in place. No certificate, no audit
   report. The operator can state controls it has, not a label. A
   certification would be bought (a consultancy and an auditor, usually
   six to twelve months) [judgment]. See readiness (EA1).
8. Penetration test? Not in place. No external test has been done.
   Closing it means commissioning one (a cost band in EA1).
9. SSO, role-based access, multi-factor for the client's users? Partly.
   Roles exist in the product (named person per release). Single
   sign-on through the client's identity provider is not built.
10. Continuity if the platform is down on opening day? Partly. The
    queue retries and the audit trail resumes. There is no stand-by
    host and no tested failover. Mitigation for 22 April: every
    opening-week post is released and scheduled in advance in
    the client's own channels; a person posts by hand if needed.
11. Insurance limits: professional indemnity, cyber, general liability?
    Not in place at the product's level. Blocked by: the operator buys
    cover; a broker quote is needed (cost band in EA1).
12. Indemnity for third-party intellectual property in output? Not in
    place. The agency's own generation services have terms that do not
    all give commercial rights on the current plan (the owner's ledger
    4cj records the open question with one provider and the free plan on
    another). No client work should run on those until answered.
13. Client owns all output; no reuse for others? Partly. Intended and
    stated in the pack; not in a signed contract yet. Output made with a
    provider whose terms do not grant ownership cannot be promised.
14. Exit: return and deletion within 30 days, certified? Partly. The
    access checklist (03) gives the offboarding steps. A certified
    deletion statement is a document a person signs; the process
    for deleting every copy, backups included, is not yet written.
15. Hourly rate card? Not in place by design. The price is the cost of
    delivery times five (the owner's rule). We can show the worked cost
    sheet (02) and the monthly cost log. If procurement needs an
    hours table, the owner decides whether to give one.
16. Payment terms 60 days, AED, VAT, e-invoice? Partly. AED and VAT can
    be done; the e-invoice format rule is in the compliance pack;
    payment terms are the operator's decision (a person).
17. Anti-bribery, modern slavery, conflict declarations? A person at the
    operator signs these. The agents cannot.
18. Named people, cover for a day off? Not in place. The agents are the
    team; the humans are the account owner, the managing director and
    the operator's staff. A named person above each release is the rule.
19. A Dubai-based account lead reachable by phone 7 am to 1 am? Not in
    place until the operator names a person and a phone line.
20. A sample of Arabic work and who checked it? Yes: 05 and 13 here. The
    checker is an agent (the Arabic editor). The client's own Arabic
    reader is the human check; that is a person the client names.

Count: Yes 2, Partly 10, Not in place 7, a person signs 1.

## What a global buyer would conclude

The strengths are the audit trail, the human release rule, the Arabic
check and the written offboarding. The weak points are paper
(certification, test, insurance, SSO, signed contract) not craft.
These close with money and a person, not with a build. Honest summary
for the buyer: "not yet" on certification, test and cover; ask us for
a dated plan. See 18 for the cost and who does it.
