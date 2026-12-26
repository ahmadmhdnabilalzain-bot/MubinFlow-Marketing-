# U-licence-invoice: the client's trade licence is for the invoice

ROLE: WORKER

Branch `claude/u-licence-invoice`, from `claude/adoring-franklin-htqrwx`.
Time limit 60 minutes. Push within 30 minutes. Open no pull request.
Report to the lead session `session_01CnH9wt6XhAcUhHV3HNiWX3` with
`send_message`: files changed, checks with output.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4gh and 4ga.

## Decisions already made (owner, LEDGER 4gh)

1. The client's trade licence is taken to issue a proper invoice and
   quotation: legal name, address, licence number, issuing authority,
   TRN where VAT-registered. Nothing more.
2. The licence is never used to check, stop or reject what the client
   asks or advertises. Remove every rule that compares the licensed
   activity with the advertised one and stops or declines on it.
3. Unchanged: a request is still declined by the agency's own rules
   (claims, guarantees, consent, the never-list), and health and
   medical clients still state they hold any advertising approval
   their regulator requires before a creator is booked (4ga). Creator
   advertiser permits stay as they are.
4. A mismatch between the licence, the profile and the site (name,
   address) is raised because the invoice must be right.

## Work

Find every place with `grep -rn -i "licensed activit\|licence scope"
skills agents org protocol` and fix it to 1-4, starting with
`skills/compliance/permit-chain-check.md` (the advertiser step),
`skills/client-onboarding/uae.md` ("Legal entity and licence") and
`skills/client-onboarding/playbooks/write-client-brief.md` (step 2).
Make sure the account manager's and project manager's invoice or
quotation templates carry the licence's legal name, address, licence
number and TRN; add the fields where missing. Financial-promotion
rules on regulated financial products are not the trade licence:
leave them. `agents/*/agent.md` is generated: change sources, run
`pnpm gen`, and keep `gen:check` clean.

## Checks

`node tools/validate-pack.mjs` on every pack changed;
`node tools/check-lines.mjs`; `pnpm install --frozen-lockfile` then
`node --test tools/*.test.mjs` and `pnpm gen:check`; paste outputs.
