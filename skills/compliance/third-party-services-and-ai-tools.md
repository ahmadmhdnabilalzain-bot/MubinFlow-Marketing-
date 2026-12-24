# Third-party services and AI tools: what may be sent

Verified: 2026-12-06

Read before uploading any client media, brief, footage, voice, face,
script or customer record to a generation tool, an analysis or
transcription service, a cloud editor, a review link or any service
the client's own users do not run. The legal side of personal data is
in [personal data](data-protection.md); labels on AI output are in
[AI-generated content](ai-generated-content.md). This file decides
what may leave, on what terms, and what the operator must have switched
on first.

## 1. What counts as a third-party service

Any service outside the client's own users and the agency's approved
systems that receives content: generation (image, video, voice,
music), analysis (transcription, captioning, translation, tagging,
face or object detection), editing and design suites with cloud
features, review and proofing links, file-transfer sites, stock sites,
scheduling and analytics tools, and browser extensions that read a
page.

Two things are always true.
- A service hosted abroad is a cross-border transfer of any personal
  data in what you send [S21] Arts 22 and 23; see
  [personal data](data-protection.md) section 5.
- The same product has different terms by plan. A free or personal
  plan and a business or paid plan of one vendor can differ on training,
  human review and retention (section 4). The plan decides, not the
  brand.

## 2. Sort the content before choosing the tool

Four classes. Decide the class of each file or prompt first.

- **Class 1, public**: already published, or the client's public brand
  assets, with no personal data. May go to any tool on the approved
  list.
- **Class 2, confidential, no personal data**: unreleased campaign,
  unreleased product, prices not yet announced, internal figures,
  scripts and storyboards, source footage with no identifiable person.
  Only a tool on the approved list, on a plan whose terms exclude
  training, with the settings in section 5 on.
- **Class 3, personal data**: identifiable faces or voices, customer or
  staff records, lists, testimonials, chat logs, patient or pupil
  content (health data is sensitive [S21] Art 1). Only with written
  approval from the client's data owner (section 6), a tool on the
  approved list, a processing contract, and the transfer recorded.
- **Class 4, never**: passwords, tokens, keys, ID documents, card data,
  health records, anything about a child, a ruler or a national symbol
  for generation (see [AI-generated content](ai-generated-content.md)),
  and content the client has told you is under legal hold. Stop and ask
  the client.

Rule: when unsure between two classes, take the higher one. [judgment]

Reduce before you send. Cut the clip to the seconds needed, crop out
people not needed, replace names with placeholders in a prompt, and
send a low-resolution proxy where the task allows. Done when the
upload holds nothing the task does not need (data minimisation, see
[media access and retention](media-access-and-retention.md)).

## 3. What may go to a generation or analysis service

- Reference images and clips the client owns or has licensed for this
  use (see [licence record](licence-record.md)). A licence that bars
  "use in AI tools" or "machine learning" bars upload.
- A real person's face or voice only with written consent that names AI
  use (see [people consent in media](people-consent-in-media.md)).
- Customer data: not in a prompt, not as a reference, not as a
  training set for a custom model, unless Class 3 approval exists.
- A competitor's or third party's work: do not upload as a reference to
  be reproduced; see the reference rule in the creative director's
  framework.
- Outputs: keep prompt, tool, plan, date and settings with the asset.
  The tool's terms decide commercial use of the output; record the
  clause (see [licence record](licence-record.md) section 5).

## 4. Read the terms: what to look for, and what the vendors say

Seven things, in this order. A tool fails if it fails any of 1 to 3.

1. Is content used to train or improve models, by default or by
   setting?
2. Can staff or contractors read content (human review, safety
   review, feedback)?
3. How long is content kept, and can you delete it?
4. Who owns the output, and is commercial use allowed on this plan?
5. Where is it hosted, and which sub-processors see it?
6. Are outputs, links or galleries public by default?
7. What happens to an uploaded voice or face: stored, reused, deleted?

What the vendor pages said on 2026-12-06, re-read 2026-12-14. These
change; reopen the page and date the check before relying on a line
[judgment].
- OpenAI: business products and the API are not used to train models
  by default unless the customer opted in [S120][S121]. Individual
  plans may be used unless the user switches the training setting off
  [S121]. Abuse-monitoring logs are kept up to 30 days by default
  [S125]; Zero Data Retention or Modified Abuse Monitoring needs prior
  approval, and the stored-state endpoints (assistants, threads,
  files, vector stores, batches) are not eligible [S19924]. The
  Responses API keeps state 30 days unless `store` is false, and
  Zero Data Retention forces it false [S19924]. A help page adds that
  some API content may train safety classifiers for customers without
  modified retention and not managed by sales [S121]. Enterprise: 30
  days after deletion [S120].
- Anthropic: commercial products are not used for training by
  default (page dated 18 August 2026); feedback you submit can be, and
  a thumbs up or down stores the whole conversation up to five years
  [S19921]. Consumer plans use chats if the user allows it, if a chat
  is flagged for safety review, or by opt-in programmes; incognito
  chats are not used (page dated 16 March 2026) [S19922].
- Google Gemini API: unpaid use is used to improve products and human
  reviewers may read it; the terms say not to submit sensitive,
  confidential or personal information (effective 23 March 2026)
  [S19923]. The paid-service data terms do not cover unpaid use by
  a UAE user, so the unpaid terms apply [S19923]. Paid use is not
  used to improve products, and logs are kept for a limited time for
  abuse checks [S124].
- Pattern: the free or personal plan is the risky one, and a single
  feedback click can undo a no-training default. [judgment]

Other tools (image, video, voice, music generators, editing suites):
open the vendor's own terms and privacy pages and record the answers to
the seven questions. A vendor that does not answer questions 1 to 3 in
writing is Class 1 only. [judgment]

## 5. The operator's settings that must be on

The operator is the company that runs the service. The operator sets and
records each setting that exists on a plan once, outside any order. No order
waits: a tool whose settings are not in the register gets Class 1 content
only.
- A business, team or paid account, never a personal one.
- Training opt-out: the "improve the model for everyone" or equivalent
  setting is off, or the plan excludes training by its terms.
- Human review and feedback sharing off where a setting exists; tell
  staff not to use thumbs-up or feedback buttons on client content.
- Retention at the shortest period the feature allows; chat or
  generation history off where the work does not need it.
- Link sharing, public galleries and "community" features off;
  generated items private.
- Memory or personalisation features off for client work.
- Sign-in with multi-factor authentication; named users; no shared
  logins; an audit log if the plan has one.
- Connectors to client drives, mail or CRM off unless approved.

Evidence: a dated screenshot or export of each setting in the tool
register, with plan name and who checked. Done when the register shows
every setting for the tool, or states that the plan has no such setting
and so the tool is Class 1 only.

Re-check at every vendor terms change, every plan change, and every
quarter. [judgment] Defaults change after updates; a setting that was
off can come back on.

## 6. Approval before real customer data goes in

Class 3 needs one record, kept with the item:

```
Client and data owner (named at intake):
Tool, plan, hosting country, vendor contract in place:
Data sent: what, how many people, which fields
Purpose and why no invented or consented data would do:
Settings of section 5 evidenced: ref
Retention: deleted from the tool on (date), by whom
Approval: who, when, proof ref
```

No record, no upload. Approval from the data owner does not replace
the people's own consent where the law or the contract needs it, and no
agent can approve in the data owner's place. The client
releases anything public made with the data (release level, LEDGER 4a).

## 7. Failure modes

- A staff member pastes a client brief into a personal account: stop,
  record, tell the data owner, and delete from the tool where it allows.
  A breach duty may follow; see [personal data](data-protection.md)
  section 6.
- "Thumbs up" on a good output sends the whole conversation, including
  the client's script, to the vendor for review [S122][S123].
- A free tier is used because the paid one hit its limit midweek.
  Rule: wait or ask for budget; do not drop to a plan that trains.
- An editing suite switches on an AI feature after an update and
  uploads clips for analysis. Check the settings list after updates.
- A review link left open: anyone with it sees an unreleased campaign.
  Use named viewers and an expiry (see
  [media access and retention](media-access-and-retention.md)).

## 8. Worked example (fictional)

Sahaab Skin Clinic asks for a free online tool to transcribe and caption
a patient testimonial video before the doctor reviews it.
1. Class 3 and health-related: a patient's face, voice and story.
2. The tool is on a free personal plan; the vendor will not state its
   training position. It fails questions 1 to 3.
3. Decision: do not upload. Offer captions written by the agent from the
   script, or a business-plan tool with the section 5 settings evidenced
   and approval from Dr Reem and Faisal on the record.
4. The testimonial itself still needs the patient's written consent and
   the health file's rules before it can be used at all.

## Choosing

Pick the tool route by the class of the content, then by the plan
[judgment].
- Class 1, public brand assets, no personal data: any approved tool.
- Class 2, unreleased campaign, prices, scripts, faces absent: approved
  tool on a business plan with training off and settings evidenced.
- Class 3, faces, voices, customer or patient content: written data
  owner approval, contract, transfer recorded, minimum cut and crop.
- Class 4, keys, ID, card data, health records, children: never.
- Unsure between two classes: take the higher.
- Vendor will not answer questions 1 to 3 in writing: Class 1 only.
- Free or personal plan after a business plan hits a limit: wait or ask
  for budget; never drop to a plan that trains.
- After any update: re-check the section 5 settings; defaults return.

Traps
- A thumbs-up on a good output sends the whole conversation for review
  [S122][S123].
- A review link left open with no expiry.
- Pasting a client brief into a personal account.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
