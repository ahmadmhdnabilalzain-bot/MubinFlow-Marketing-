# Live run: hosting, adjustments and live deploy (4lo)

Run on 2026-12-16 (LEDGER 4kg). Script: `live-run.ts` beside this file.
Command, from `packages/host-file`:

`node --import tsx ../../lab/w-host-deploy/live-run.ts <scratch>`

Honest scope: the host is a local HTTPS stand-in (self-signed certificate
pinned by the check, host name verified), because no Cloudflare token is
reachable through the proxy (api.cloudflare.com is not among its hosts).
DNS is a stand-in resolver; no client domain is touched. The GoDaddy
provider is tested against a scripted API only: no GoDaddy credential
exists here. Everything else is the real code on the real file host.


## 1. Where is the site hosted?

path: file adapter `cpanel`, DNS `records`
- asks: an API token with an expiry; no owner login (cPanel) (secure-form)
- asks: the DNS records we give you, added at your own registrar (client-hand)

## 2. Adjustment rounds

round 1: asked, changed, done
round 2: asked, changed, done

## 3. The client approves the final version


## 4. Files handed over, nothing live: the launch will not close

close the launch: not live: the site was not checked live on the client's domain: handing over files does not close the job
close the job: the site was not checked live on the client's domain: handing over files does not close the job

## 5. Deployed, but DNS still points elsewhere

live check 1: passed=false https=true dns=false A rimal-cafe.example gives 203.0.113.9, not 127.0.0.1
close the launch: not live: the live check of rimal-cafe.example failed

## 6. DNS right, but a stale page is served

live check 2: passed=false https=true dns=true /menu is not served as built (status 200)

## 7. Live: HTTPS answers, DNS points, pages as built

live check 3: passed=true https=true dns=true 
close the launch: closed
close the job: closed

## 8. A host we have no adapter for: DNS records, checked

fallback=true; asks: client-hand
records not yet resolving: A rimal-cafe.example gives 198.51.100.20, not 198.51.100.7

## History

1 opened: Job opened: Website
2 step-started: operations-manager began sign-off, round 1
3 hosting-recorded: Hosting: cpanel, registrar A UAE registrar, DNS at uae-registrar
4 adjustment: Round 1 asked: Make the phone number bigger
5 adjustment: Round 1 done: Done: Make the phone number bigger
6 adjustment: Round 2 asked: Swap the second photo
7 adjustment: Round 2 done: Done: Swap the second photo
8 client-approval: Final version 10 approved by Layla
9 live-check: Live check of rimal-cafe.example failed at version 10
10 live-check: Live check of rimal-cafe.example failed at version 10
11 live-check: Live check of rimal-cafe.example passed at version 10
12 step-closed: Step closed: approved
13 closed: closed

## Launch files in the job folder

clients/C-0007/jobs/C-0007-J001-website/launch/hosting.json
clients/C-0007/jobs/C-0007-J001-website/launch/adjustments.json
clients/C-0007/jobs/C-0007-J001-website/launch/approvals.json
clients/C-0007/jobs/C-0007-J001-website/launch/live-checks.json

## Checks

PASS cPanel path uses the cpanel adapter
PASS hosting recorded
PASS approval recorded
PASS launch refused on files alone
PASS job refused on files alone
PASS DNS wrong fails
PASS launch refused, live check failed
PASS stale page fails
PASS live check passes
PASS launch closes when live
PASS job closes when live
PASS an unresolved record is named
PASS a resolved record passes

13 of 13 checks passed; paid calls: 0; cost USD 0
