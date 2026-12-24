# S4 scout SA, part 2: workflow-automation tools as a route

Since ruled: not used. No workflow-automation tool (n8n, Activepieces,
Make, Zapier, Pipedream) is built into the product (4aq).

Read on 2026-12-06. The lead's addition to part SA. Continues
`docs/research/s4-sa.md` (same status words: verified, reported, not
found). No client is named. Nothing here says any route is compliant,
certified or accepted by a regulator; who must check is named.

## 1. The question

Could a general workflow tool (n8n, Activepieces, Make, Zapier,
Pipedream) sit behind the Connector port as an adapter, for a product
sold to many client businesses, where each client grants access to its
own social and advert accounts and our software acts on those grants?
The lead's working position: the product's own engine stays the only
place where the agency's workflow, approvals and money rules live, so
such a tool could only be an adapter at the edge.

## 2. Verdict in five lines

1. The position is confirmed by the sources: every one of these
   tools' licences turns on who controls the workflow logic. If our
   engine holds it and clients never build, the licences can be met.
2. Only n8n and Activepieces (self-hosted) fit without a contract
   with a vendor, and only n8n's own FAQ answers the "client grants
   its own account" case; it says yes if clients cannot build.
3. Zapier's terms bar "a hosted or managed service to others"
   unless a White-label Agreement is signed; Make's clause text could
   not be read; Pipedream was switched off by its owner on the day
   read.
4. None of them gives an approval shortcut for self-hosted use: the
   OAuth app, its review and the token custody are still ours.
5. As adapters they rank below Ayrshare and Zernio (note 1, section 7):
   the same grants, a coarser interface, and no gain in approvals.

## 3. n8n

Sources, all read 2026-12-06: raw.githubusercontent.com/n8n-io/n8n/
master/LICENSE.md; docs.n8n.io/sustainable-use-license/;
docs.n8n.io/n8n-community-license/community-license/license-faq/;
n8n.io/pricing/. Verified unless marked.

### The licence, in its words

LICENSE.md, "Limitations": "You may use or modify the software only
for your own internal business purposes or for non-commercial or
personal use. You may distribute the software or provide it to others
only if you do so free of charge for non-commercial purposes." Files
with ".ee." in the name need an Enterprise licence.

The licence page: for a use not permitted, "You must sign a separate
commercial agreement with us. We actively encourage software creators
to build with n8n in their products; we just ask them to sign an
agreement laying out the terms of use, and the fees owed".

### What its own questions-and-answers page says

Using it as the back end of a product (license-faq, "n8n as a
backend engine in your own product"): "You can use n8n as a backend
processing engine in your own product under the Community license, as
long as only your backend communicates with n8n, and end users do not
access n8n UI or configure n8n workflows."

Holding customers' own credentials (license-faq, "Workflow building,
credentials and control"): "End users may connect their own accounts
and credentials to automations you have built for them, as long as
they cannot access the n8n workflow builder or configure workflow
logic themselves." And: "Whether credentials are end-user-owned or
operator-owned is secondary; what matters is whether the end user can
build or modify workflows." The page lists as allowed: "Use n8n
behind the scenes in your own product, where users can use and trigger
the automations you built, and even connect their own accounts to
them."

Not allowed (same page): "Host n8n as a service and allow your clients
to build workflows"; "Allow external end users to build or configure
their own workflows through your product, whether via a custom UI, our
API, MCP, or an AI agent acting on the user's behalf"; "White-label
n8n". Its test: "is n8n the thing being sold, or is it a tool that
supports something else being sold?" An "Automation-as-a-service"
example, where "customers are buying the ability to create/operate
workflows powered by n8n", is not allowed.

Read against us: our clients do not build workflows and the product's
value is the agency, not n8n, so the stated tests are met on their
face. Two cautions in the page itself: its own marketing example (a
platform "scheduling posts") says the allowed case uses "the
operator's own API keys", whereas ours holds the clients' grants; and
for products shipping to customers it says "Confirm your architecture
with license@n8n.io before launch". The AI-agent line also bites if
any client-facing agent can edit a workflow. Who must check: the
owner's lawyer, with a written answer from license@n8n.io.

### Embed, and price

n8n.io/embed returned 404 on the day; its pricing page lists
Starter 20 EUR, Pro 50 EUR, Business 667 EUR a month (euros, page
text; "workflow executions" are the unit; the counts were not read)
and Enterprise "custom". Embed price: not found on n8n's pages.
Reported (a docs mirror and cost articles; one from a competitor):
about $50,000 a year, negotiated; one forum reply claims a few thousand
euros. Enterprise self-hosted from 8,000 EUR a year (reported). Plan
on "ask for a written quote".

### Coverage (docs.n8n.io node pages, 2026-12-06)

- Facebook Graph API node: raw GET, POST, DELETE to Meta's own
  interface (plus a video-upload host). It reaches posts, comments,
  insights and ads only if our own Meta app holds the permissions.
- LinkedIn node: create a post only (person or organisation).
- X node: create or reply to a post, delete, search, like, repost;
  create a direct message.
- Google Business Profile node: posts (create, update, delete, get),
  reviews (get, reply, delete reply); a trigger node exists.
- YouTube node: channels, playlists, videos; the list read was cut
  short, so upload and comment operations are not confirmed here.
- TikTok, Snapchat, Instagram as named nodes: not found on the
  pages read. Adverts other than through the raw Graph node: not found.

Grant held: in n8n's credential store on our own server; our app, our
tokens. Gain: a ready node for the long tail. Loss: no idempotency
key, no replay record, no signed call-back model; every field of
the port's `accountState` and spend guard would be our code anyway.

## 4. Activepieces

Sources read 2026-12-06: raw.githubusercontent.com/activepieces/
activepieces/main/LICENSE; activepieces.com/pricing;
activepieces.com/embed; activepieces.com/pieces (list partly read).

- Licence (verified): MIT "Expat" for everything outside
  `packages/ee/` and `packages/server/api/src/app/ee`; those
  directories carry a separate licence (not read). MIT allows use,
  sale and sublicence, so the back-end use is open for the community
  part. Who must check: a lawyer, on whether any enterprise directory
  feature is needed.
- Embed (verified, pricing page): "From $36k a year", "Talk to
  sales"; "Embedding is a contracted plan, so we size it with you"
  (embed page). It gives a white-label builder, one project per
  customer with its own connections, history and task limits, and
  connections can be created over the API "when you provision the
  project", so we could push a client's grant in. That is for putting
  a builder in front of customers, which we do not need.
- Cloud price (verified, USD a month, page text): Free $0; Plus $20;
  Team $200; extra credits $0.007 each. Self-hosting Community is free.
- Coverage: the list page shows Facebook Pages, Instagram for
  Business, LinkedIn, Twitter, YouTube, Google Ads. TikTok, Snapchat
  and Business Profile: not seen (list read in part). Reading
  comments, messages, results and ads depth per piece: not read.
- Grant held: in the instance's connections (ours if self-hosted).

## 5. Make

Pages make.com/en/pricing, /terms-and-conditions, /enterprise refused
the reader (HTTP 403) on 2026-12-06, so the clauses and prices were
not read; nothing is quoted.

- Terms: its terms page says use is governed by a Master Service
  Agreement; the page lists a March 2026 version (reported, search
  result). Clause on use for others: not found.
- White-label: a separate OEM arrangement exists; its help centre says
  it explains how "an OEM customer" manages "their white-labeled
  instance of Make" (developers.make.com/white-label-documentation/
  make-white-label.md, verified). OEM terms and price: not found.
- Coverage, grant custody, price at one and a hundred clients: not
  found.

## 6. Zapier

Sources read 2026-12-06: zapier.com/legal/terms-of-service;
zapier.com/legal/white-label-agreement; zapier.com/pricing.

- The clause (terms, "Restrictions"): "you will not and will not
  permit anyone else to: (i) sell, sublicense, distribute, transfer,
  or rent the Service (in whole or part), grant non-users access to
  the Service or use the Service to provide a hosted or managed
  service to others". Our use, a product that runs workflows for
  clients on a Zapier account, would be a managed service to others.
- The way out (verified): a White-label Agreement "governs Company's
  access to, embedding of, and distribution of the White-label
  Service" for companies that signed a Zapier Order linking to it.
  Price: not found.
- Price (verified, USD, page text; billing period not stated):
  Free $0 for 100 tasks; Professional $19.99 for 750 tasks; Team $69
  for 2,000 tasks. Cost at a hundred clients: depends on tasks per
  step; not read beyond the tier names.
- Coverage of the eight, results, comments, adverts: not read.
- Grant held: a connection in the Zapier account, under Zapier's
  terms, held by Zapier.

## 7. Pipedream

- On 2026-12-06 its pricing page (pipedream.com/pricing.md) answered
  HTTP 503 with: "We are investigating a cybersecurity incident and
  out of an abundance of caution, we have temporarily disabled the
  service. Updates will be posted to: https://status.pipedream.com/".
  Every Pipedream page tried (pricing, connect, terms) gave the same
  503. A tool that holds clients' tokens and has just been switched
  off for an incident is a fact for the owner.
- Reported (search results; not read as pages): Connect is billed by
  "external users" and credits (a first tier with 100 development
  users, then about $2 an external user; credits about $0.012 each
  beyond 10,000); one forum answer says OAuth apps need your own OAuth
  client; Workflows and a String product to shut down on 2027-03-31,
  Connect unaffected.
- Terms, coverage, price at a hundred clients: not found.

## 8. Could each sit behind the Connector port?

- n8n self-hosted: yes, at the edge. Licence met if clients cannot
  build; confirm in writing. Loses idempotency, signed call-backs.
- Activepieces self-hosted: yes. MIT community; check the ee
  directories. Same losses; piece coverage unverified.
- Zapier: not without a white-label contract; the terms bar a
  managed service. Tokens stay with Zapier.
- Make: cannot say; clause not read.
- Pipedream: not now; switched off on the day read.

How it would work, the same for all: the engine calls a webhook with
an idempotency key and a record; the tool performs one platform call
with a stored credential and returns the platform's answer as data.
The port's own refusals (not linked, wrong client, not permitted)
remain in our code before the call. The tool's run log is not our
audit record: the engine must write its own.

What we would gain: ready-made nodes for a long tail the product has
no adapter for, and non-social glue (e-mail, CRM) later. What we would
lose against the platforms' own interfaces: one more holder of every
client's token; one more failure and rate-limit layer that hides the
platform's own errors; no platform-signed call-backs unless wired by
hand; a licence question that must be answered in writing; and no
shortcut on approvals when self-hosted (Meta, TikTok, LinkedIn and
Google reviews are for the app that holds the grant; section 2 of note
1 applies unchanged).

## 9. Ranking within the whole comparison

Workflow tools rank last for this port: Ayrshare, Zernio, Postiz,
then our direct integrations come first (note 1, section 7). Use n8n
or Activepieces only if the owner wants one self-hosted layer for
long-tail platforms and accepts the licence answer in writing.

## 10. The owner's decisions

- Whether to ask license@n8n.io for a written answer on our
  architecture and an Embed quote (a contact with a vendor, no spend).
- Whether to accept a self-hosted layer holding clients' tokens.
- Any White-label or OEM contract with Zapier or Make: money and an
  agreement.
- Lawyer's reading of the n8n and any ee-directory licence.

## 11. What remains unknown

- Make's terms, prices and coverage; Pipedream's terms and when it
  returns; Zapier's white-label price and the eight platforms' app
  coverage.
- n8n's execution counts per plan, the true Embed price, and nodes
  for TikTok, Snapchat and Instagram.
- Whether any tool passes the "made by a model" flag through.
- UAE availability and Arabic handling of any of them: not stated on
  any page read.
