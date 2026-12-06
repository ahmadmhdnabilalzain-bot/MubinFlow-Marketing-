# Playbook: send the contract and check scope before work starts

Verified: 2026-12-06. Trigger: the client says yes. The agent sends the contract
and scope pack for e-signature only after the account manager releases
it, and checks that the paperwork exists. It never drafts, alters or
interprets legal terms; wording, price and terms belong to the account
manager and counsel.

Inputs: `proposal` (consumed from the managing director); the
contract and scope pack released by the account manager; the scope
list; the brief draft.

Step 0: when the account manager releases the pack, send it through
the e-signature tool unchanged, to the licence signatory. Done when
the envelope shows as sent and the release is logged.

## Steps

1. Confirm the signed document exists and matches the scope list in
   the brief: services, channels, deliverables, term, start date.
   Done when each service line in the brief appears in the signed
   scope, or the gap is sent to the account manager.
2. Confirm who signed. Compare the signatory with the licence copy
   and the authorised signatory record. Done when the name and role
   match, or the account manager has accepted the difference.
3. Confirm the signature method. Electronic signature is recognised
   under the UAE electronic transactions law, which strengthens the
   legal value of digital signatures [unverified]; some matters may be
   excluded by other legislation, so the account manager decides for
   unusual documents [unverified]. Done when the audit trail from the
   e-signature tool is saved.
4. Confirm the deposit and first invoice. Check that the invoice
   details are complete: legal name, address, tax registration
   number if registered, amounts in AED, VAT basis [S41]. Done when
   finance confirms the deposit status.
5. Confirm the named approver, turnaround and what silence means.
   Done when it is in writing.
6. Confirm the media budget responsibility: who holds the card on the
   ad accounts (the client), spend caps, and the approval rule for
   changes. Done when each account has a cap and an owner.
7. Confirm NDA and data-processing note if customer data is in scope.
   Done when signed or marked not needed.
8. Confirm permits (see `uae.md`). Done when numbers are recorded or
   the pause rule is written.
9. Release start: tell the project manager the start date, the
   dependencies and the first four review dates. Done when the project
   manager acknowledges.

## Decision points

- Unsigned but "agreed by email": do not start paid work or accept
  access. Start low-risk discovery only if the account manager says
  so in writing.
- Deposit unpaid: pause access requests that give the agency control
  of spend; allow baseline reading only if the account manager agrees.
- Scope in the kickoff differs from the signed scope: stop, send to
  the account manager. Never settle by agreeing verbally.
- Client asks for a legal change or a discount: refer, do not answer.

## Quality gate

Four facts are evidenced by file or message: signed scope, signatory,
deposit status, named approver.

## Failure modes

- Starting on goodwill and discovering later that scope was never
  signed.
- Letting the agency hold the media card or prepay on its own card.
- Treating the welcome email as the contract.

Effort: 45 minutes.
