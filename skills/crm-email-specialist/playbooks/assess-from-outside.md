# Playbook: assess a new client from outside

**Advice only: not a service we sell.**

Trigger: the client brief is signed, a site address is known and no
CRM, email or WhatsApp account is connected. Output:
`assessment-lifecycle`
([template](../templates/assessment-lifecycle.md)), signed by the
performance-lead. Worked case:
[Rimal](../examples/rimal-assessment-lifecycle.md).

Inputs: `client-brief`; the `site_look` tool on the client's own site;
the web search and fetch tools; what the client said at intake about
lists and tools. No export, no sending, no sign-up made in the
client's name.

From outside you see what a stranger sees of the owned channels: how
to join, what they are promised, how to reach the business. The
inside (lists, flows, results) is `given` or not assessed.

## Steps

1. Write down what intake says is running: the platform, the list size,
   how much has consent on record, which flows exist. Done when each
   is a `given` row; anything the client did not say is a `needs`.
2. Find every way to join, with `site_look` on desktop and mobile: the
   home page, the footer, a pop-up if it shows, the checkout or
   booking page, the page after sending. Done when each has a `seen`
   row with the form fields, the words on the button and the words
   of consent beside it.
3. Judge the consent wording against
   [consent and preferences](consent-and-preferences.md): is the
   channel named, is the purpose stated, is a box pre-ticked, is the
   language the visitor's. Done when each sign-up point is graded.
4. Find the routes in: WhatsApp link or button, phone, chat, form.
   Done when each is seen and its words recorded, and the opening
   hours or response promise shown (or absent) are noted.
5. Look at the page a new subscriber reaches and what it tells them
   to expect. Done when it is a row; never sign up to see the first
   email.
6. Read the client's name in search for a public sign of the owned
   channels: a loyalty page, a referral page, review prompts. Done
   when each is a `read` row.
7. Map the lifecycle you can see against the stages: join, first
   purchase or booking, repeat, renewal or reorder, win-back, ask.
   Done when each stage is marked seen, given, or not known.
8. Grade findings, pick the three opportunities a customer would meet
   first, write `notAssessed`, and send for signing.

## Decision rules

- Consent beats size. A large list with no record of consent is a
  finding about risk, graded `assumed` until the platform's records
  are shown, and the first opportunity is the record, not a send.
- A welcome email alone, given at intake, is a gap in the stages: the
  opportunities come from the first missing stage that earns most for
  this client (a reorder for a repeat product, a renewal for a
  contract, a nurture for a long sales cycle).
- Name the channel to the customer's habit: WhatsApp where the
  customer already writes to the business; email where the order
  or invoice already lives; SMS only for time-bound messages
  ([SMS](sms-marketing.md)).
- Never propose a send to the existing list in the assessment. Any
  send waits for the client's release and the consent check.
- Where the sender's domain is known from intake, say that its
  records have not been looked at; no outside look can tell you the
  sender's reputation.

## Never claim without access

List health, open or click results, deliverability or reputation,
authentication records, consent records, flow performance, the value
of the list, revenue from email or WhatsApp, a segment size. Apple
Mail privacy makes opens an unreliable measure even with access
([reporting](reporting-optimisation.md)).

## Fixed `notAssessed` lines

- Consent records and sources: needs the platform's export of consent
  and its date.
- Sender authentication and reputation: needs the domain's records and
  the sending platform's reports.
- Flow and campaign results: needs platform read access.
- List quality and segments: needs a hashed or masked export.
- WhatsApp account status and template approvals: needs the provider.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Quality gate

Three or more findings; each `observed` finding rests on a row; no
send is proposed to the existing list; consent is judged or listed
as not assessed; no figure for list value or results appears.

## Failure modes

- Signing up to see what arrives. Fix: never; it contacts the client's
  system and adds a real address to a list.
- Assuming a platform's features from its name. Fix: ask in `needs`.
- Opportunities that are "build a flow" with no first stage chosen.
  Fix: the one stage that earns first.
- Judging email alone. Fix: also the routes customers already use.

Effort: about two hours; five to seven looks. Stop at three
opportunities.

## Choosing

- No access, site known: this playbook, outside view only. Say in the
  report what it cannot see (lists, consent, deliverability).
- Access granted already: skip it and run the real audit.
- Client with several brand sites: assess each as its own sign-up
  journey, report by site.
- Competitor comparison asked: describe their public sign-up promises
  only; no sign-ups made in anyone's name, no scraping of private
  data.
