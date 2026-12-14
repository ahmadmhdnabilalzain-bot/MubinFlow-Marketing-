# Security control list

Verified: 2026-12-14

Read when the agency must show a client what it does to protect their
data, answer a security questionnaire, or decide what to fix first. The
list below follows the shape of an information security standard
(organise, people, places, technology) without claiming any
certification: the agency is not certified and says so. Not legal
advice; counsel confirms data protection duties [S6714].

## Standards the questions point to

- Identity assurance, NIST SP 800-63-4 (final, July 2025; four
  volumes: 63, 63A proofing, 63B authentication, 63C federation)
  [S33802]. A technical standard, not a market; no compliance claim.
  - IAL1, IAL2, IAL3: proofing strength; IAL3 needs an attended
    proofing agent and at least one biometric. IAL1 was repurposed
    in revision 4, so a revision 3 reading of IAL1 is wrong [S33803].
  - AAL1, AAL2, AAL3: AAL1 single or multi-factor; AAL2 two distinct
    factors; AAL3 a non-exportable key, phishing resistant [S33803].
  - FAL1, FAL2, FAL3: federation protection. By impact: low is
    IAL1, AAL1, FAL1; moderate IAL2, AAL2, FAL2; high IAL3, AAL3,
    FAL2 or FAL3 [S33803].
  - Use: name the level a client asks for, say what we run (control 9),
    never claim a level without the evidence folder.
- Cloud security questionnaire: CSA CCM and CAIQ v4.1, released 27
  January 2026: 207 controls in 17 domains. Submit the STAR Level 1
  CAIQ file, not the CAIQ inside the CCM download, to the registry
  [S33804]. Number of CAIQ questions: not read today; count the
  downloaded file before quoting it.
- Central bank rules for financial clients: read the compliance
  pack's [bank and insurer clients](
  ../../../compliance/central-bank-outsourcing-and-op-risk.md). It holds
  the outsourcing, operational risk and continuity rules; financial
  promotion is a separate file there.

## Log and re-run rules

1. Preserve a log before scrubbing it: copy the original to the
   evidence folder, hash it, then redact the working copy. Case: an
   automation log holds a client token; copy, hash, rotate the token,
   then redact; deleting first loses the evidence.
2. Fix and test in a sandbox before re-running a job that reaches
   outside (posts, emails, spend). Done when the sandbox run matches
   the expected output; the real re-run needs its release.

## Rule

Controls are a short list, each with an owner, a check, a frequency
and evidence. A control without evidence does not exist for a
questionnaire. Start with 25 controls; add one only when a risk needs it.

## The list (id, control, check, how often)

Organisation
1. Owner per system named in the register. Check: register has no
   blank owner. Monthly.
2. Written security rules, one page, read by every person and agent
   operator at joining and yearly. Check: signed log.
3. Risk register includes security risks, reviewed with the managing
   director monthly.
4. Supplier list with risk grade ([vendor register](vendor-risk-register.md)).

People
5. Screening of staff and freelancers at the level the contract allows.
6. Confidentiality in every contract and freelancer agreement.
7. Joining and leaving steps done the same day (see
   [secrets and devices](secrets-and-devices.md)).
8. Short training at joining and each year: phishing, data handling,
   AI tools, reporting an incident.

Access
9. Single sign-on or two-step sign-in on email, ad accounts, banking,
   code, vault, AI tools. Check: console report, monthly.
10. Least privilege by role; access review monthly (see
    [access review](../../checklists/access-review.md)).
11. Admin accounts separate from daily accounts.
12. Client data in client-specific workspaces.

Technology
13. Encrypted disks and backups. 14. Patching dates. 15. Endpoint
protection and a managed app list. 16. Secrets in a vault, rotated.
17. Logging on sign-in and admin actions, kept 12 months [judgment].
18. Backups tested ([restore drill](restore-and-recovery-drill.md)).
19. Network: no public admin pages; segmented guest network.
20. Email: SPF, DKIM, DMARC at enforcement for the agency domain.

Data and AI
21. Data map: what client data, where, why, how long.
22. Retention and deletion by contract (see
    [retention](../../playbooks/retention-schedule.md)).
23. Rules for AI tools: no client personal data into tools without a
    contract term; model and prompt changes through
    [prompt and evaluation ops](prompt-and-eval-ops.md).
24. Incident response with severity levels
    ([incident response](../../playbooks/incident-response.md)).
25. Penetration test intake: see below.

## Penetration test intake

When a client asks for a test or the agency orders one: scope in
writing (systems, dates, source addresses, exclusions), written
permission from the system owner, a tester's insurance and
confidentiality terms, a safe window, a contact on both sides,
retest included, report format with severity and fixes. Trap: a test
of a vendor's system without the vendor's written permission.
Vendor-hosted systems follow the vendor's own test rules.

## Evidence

One folder per control: policy, last check, screenshot or export, date,
name. Questionnaire answers link to the folder, never to memory.
See the
[questionnaire answers template](
../../templates/security-questionnaire-answers.md).

## Choosing

- Controls list (this file): fits an agency under 50 people. Not as a
  certificate. Why not copy a 100-control standard: unowned controls
  rot and make false answers.
- Formal certification: fits when clients or tenders demand it; costs
  an assessor and needs the owner. Why not first: build the habits
  and evidence the list gives, then judge the cost.
- Open-source GRC tools (Eramba) versus a spreadsheet: a spreadsheet
  until the list passes 60 rows; paid GRC needs the owner.
