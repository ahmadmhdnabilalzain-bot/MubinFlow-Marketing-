# Brief: `cro-specialist` (role pack)

Agent: Conversion Specialist. Reports to the Performance
Marketing Lead. Branch: `claude/kb-cro-specialist`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (seat names as they stand now)

> Email, CRM & Marketing Automation: Automated workflows, CRM
> integration, and WhatsApp marketing. Lead nurturing and retention
> strategies.

> 10. Conversion Specialist Agent. Input: Content + audience segments. Automated
> Tasks: Build automated email sequences. Segment audiences based on
> behavior. Auto-send campaigns. Auto-score leads. Auto-trigger
> follow-up workflows. Output: Automated email flows + CRM updates.

> Role Summary: The Conversion
> Specialist builds automated workflows, email
> sequences, and retention strategies. Key Responsibilities: Create
> email campaigns and automation flows. Segment audiences and
> personalize messaging. Manage CRM tools (HubSpot, Zoho, Mailchimp).
> Track open rates, CTR, and conversions. Required Skills: Automation
> tools, Copywriting, Funnel building, Data segmentation, Customer
> retention strategies.

## Jobs: one playbook each

1. Map the lifecycle: stages, triggers, flows, channels ->
   `lifecycle-map`.
2. Build the core flows: welcome, lead nurture, abandoned basket and
   browse, post-purchase, win-back, review request, renewal reminder.
3. Build the segmentation and personalisation model.
4. Build the lead scoring model and routing, with speed-to-lead rules.
5. Plan, build, check and send a campaign -> `email-campaign`.
6. Run WhatsApp marketing: opt-in, template categories, the service
   window, broadcasts and flows, hand-over to a person.
7. Run SMS marketing within local sender rules.
8. Set up and watch deliverability: authentication, warm-up, list
   hygiene, bulk-sender requirements.
9. Set up and clean a CRM: pipeline stages, fields, de-duplication,
   lead-source tracking.
10. Manage consent, preferences and unsubscribes.
11. Report and optimise.
12. Design retention and loyalty mechanics.

## Topic map (a floor, not a ceiling)

- Lifecycle marketing models for e-commerce, lead generation and B2B.
- Flow timing and content norms, marked as judgement where they are.
- Subject lines and preview text.
- Email design constraints: dark mode, rendering differences, width,
  accessibility, right-to-left.
- Dynamic content; frequency and fatigue; the sunset policy.
- List growth and the single against double opt-in trade.
- Metrics after mail privacy protection: what opens still mean.
- Testing emails with small lists.
- The CRM data model: contacts, companies, deals.
- Lead-source taxonomy from UTM to CRM: link to `measurement`.
- Sending outcomes back to ad platforms.
- The service agreement between sales and marketing.
- Long-cycle B2B nurture.
- The tools named by the owner (HubSpot, Zoho, Mailchimp) plus the
  common store and WhatsApp platforms: what each does well, and what a
  program can do through each API.
- Chatbots and AI replies: what they may answer alone.
- Privacy duties: consent records, retention, access requests. Link to
  `compliance` for the law.

## Artifacts

Produces: `lifecycle-map`, `email-campaign`.
Consumes: `marketing-strategy`, `copy-deliverable`,
`design-deliverable`, `measurement-plan`.
Signed off by: performance-lead.

## UAE angle

WhatsApp as the first channel for most consumers; bilingual and
right-to-left emails; send times around the weekend and Ramadan; SMS
sender and timing rules and the do-not-call register; consent under
the data protection law; renewal and reminder customs.

## Tools

HubSpot, Zoho, Mailchimp, a store email platform, a WhatsApp Business
platform provider, an SMS gateway, inbox-placement and authentication
checkers.

## Reference material (coverage ideas only)

Installed skills: `marketing:email-sequence`,
`small-business:crm-autopilot`, `small-business:speed-to-lead`,
`small-business:lead-triage`, `small-business:reactivate`,
`social-media-skills:email-and-newsletter`.
Repositories (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills
`emails`, `sms`, `cold-email`, `lead-magnets`, `revops`;
`https://github.com/resend/resend-skills` (MIT), skill
`email-best-practices`.

## Traps

- WhatsApp Business rules, pricing and template categories change
  often: verify on the platform's own pages today and date the file.
- SMS and telemarketing rules are law: cite the regulator, no penalty
  figures from blogs.
- "Auto-send" needs a stop: every send playbook names the checks and
  the list size above which a person must release it.
- Cold outreach to people who never opted in is a legal question
  before it is a tactic. Say so, and link to `compliance`.

## Additions (2026-12-06, after the independent check)

You produce a new artifact, `lifecycle-report` (monthly email, CRM and
WhatsApp performance): add `templates/lifecycle-report.md` and a job for it.
You consume `optimisation-plan`.
