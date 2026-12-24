# One profile for one client: proof of LEDGER 4zq

Run on 24 December 2026 (simulated calendar) on the local host, with
stand-ins for the mail proof, payment and model. No paid call.
Command:

    cd packages/host-prod
    PROFILE_KEPT_OUT=<file> npx vitest run tests/profile-kept.test.ts

What is real: the sign-up flow, the chat's filing step, the client's
concept pick, the host's filing of the order, the social brief builder
and the profile store. What is not: no model held the chat, so the
chat step is given the state a chat would hold; no website was built.

## How the account works in the client app

- Sign-up: the flow's `complete` step (packages/signup/src/flow.ts),
  after the e-mail code, calls `newClient`, which stores the account,
  the accepted terms and the client's folder and number (C-0001).
- The account manager is a seat, not a field of the account: no record
  assigns one to a client. It acts on each order (it signs the brief),
  and it is named on the profile lines it files.
- Two orders of one client share the account: both are kept under the
  one client id, and the profile is keyed by that id.

## Output

```
1 sign-up: account demo-lockers-c6163b (C-0001) made by flow.complete
2 website order J-1 opened; its brand filed
3 chat: the client added the product Demo Lockers - Parcel
4 concept pick c2 taken onto the order and filed
5 social order J-2: the writer's brief already holds
{
 "clientFacts": [
  {
   "about": "product",
   "say": "Their product: Demo Lockers - Parcel."
  },
  {
   "about": "business",
   "say": "Parcel lockers for offices"
  },
  {
   "about": "brand",
   "say": "Brand colours: 112233"
  }
 ],
 "approvedBefore": [
  {
   "kind": "chosen",
   "service": "website",
   "say": "Website concept c2; they said: the calm one"
  }
 ]
}
profile: products Demo Lockers - Parcel; facts 3; approved 1
  brand | Brand colours: 112233 | form: the signed intake of order J-1 | client-
      onboarding | 2026-12-24
  product | Their product: Demo Lockers - Parcel. | chat: the website intake
      chat | client-onboarding | 2026-12-24
  business | Parcel lockers for offices | chat: the website intake chat |
      client-onboarding | 2026-12-24
```
