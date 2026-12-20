# @payroll/marketing-site-deploy

Gets a client's site live on the client's own host (round 32, unit
HA1; `LEDGER.md` 4dv, 4dy; flow in `docs/benchmarks/service-routes/
host-access-flow.md`). The client buys and pays for host and domain
and gives us access through the secure form; the agent sets the site
up on protected staging, goes live only with the client owner's
release, and hands back with revoke advice. We never host a client's
site (`LEDGER.md` 4qt): this package works only on a host the client
already has, and its staging is a preview, not a live host. A client
with no host yet gets the site as a zip (`connect.ts`, none-yet), and
the order closes on our side; this package runs when they get a host.

## The steps, and where each lives

| Step | Code |
| --- | --- |
| 2 request shown in the app | `request.ts` |
| 3 the form, purpose `site-host` | `form.ts` |
| 4 read-only probe | `adapters/*`, `probe()` |
| 5 backup, restore rehearsal | `backup.ts` |
| 6 protected staging, noindex | `staging.ts` |
| 8 release by the client owner | `release.ts` |
| 9 DNS and mail records | `dns.ts`, `cloudflare-dns.ts` |
| 9 go-live, smoke test, watch | `golive.ts` |
| 10 rollback | each adapter's `rollback`, `golive.ts` |
| 11 to 12 hand-over, revoke, next-day check, delete | `handover.ts` |

## The secret

Sealed in the Secrets port under purpose `site-host` by the form. It
is opened only inside `withHost` (`credential.ts`), handed to one
adapter for one call and dropped. The caller gets the adapter's
answer, never the value; every message is scrubbed of the value and
its base64 forms; the value goes in a header, never an address.

## Hosts

`sftp` (a client the host supplies; no SSH library is bundled),
`cpanel` (UAPI, text files; binary files go by SFTP, said as a second
route), `wordpress` (REST, pages only; theme files and the database
are not reached and the client is told), `vercel`, `netlify`,
`cloudflare` (Pages; the direct-upload multipart shape is
`[unverified]`, pinned by a recorded test only). Facts: `docs/
benchmarks/web-hosting/`.

## Right first time (4eb) and no dead ends (4ea)

`goLive` runs every free check first (all nine pre-launch checks with
evidence, staging read as a visitor, the owner's release for this
exact file set, a restore point under an hour old) and writes nothing
if one fails. Every refusal carries `next`: `retry`, `second-route`,
`triage` (the automatic triage seat) or `client`; none ends in "undeliverable".

## What is never done

Ownership, contacts, transfer, the authorisation code, renewals and
payments are not in this package. A change to NS or SOA is refused
(`nameserver-change-is-the-clients`). For a registrar with no API
(tasjeel.ae, GoDaddy) `registrarSteps` writes the exact steps for the
client and reports it; no log-in is automated.

## Not here

A registrar API adapter; Plesk, Webflow, Shopify and Wix adapters; the
live proofs (no live call is made in tests).
