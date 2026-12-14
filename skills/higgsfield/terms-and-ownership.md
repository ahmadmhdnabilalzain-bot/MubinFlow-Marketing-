# Terms and ownership

Verified: 2026-12-14

Read this when a client asks who owns a generated piece, whether it
may run in a paid ad, whether Higgsfield trains on it, or whether the
file carries a mark. Source terms: last updated 2026-10-23 [S25]; still that date on
2026-12-14.

## Ownership and commercial use

- Higgsfield does not claim ownership of inputs (prompts, reference
  images, audio) or outputs, and does not restrict commercial use of
  outputs (Terms section 4.4); ads, social, brand campaigns, client
  work and products are named as fine [S30].
- No separate commercial licence exists; the right follows from the
  Terms for all users [S30]. Rights in exported outputs survive
  cancellation and account deletion, and may be transferred or
  sublicensed to clients [S30].
- Outputs are not exclusive: other users may get the same or similar
  output, and Higgsfield may make comparable content for others [S30].
  For a hero asset a client needs to own alone, add something
  unique and hand-made (real product, real face, real place).
- Plans with a visible watermark embed it at generation; paid plans
  download without it [S30]. API output: the watermark policy per
  plan is not on the developer pages: check the first output [S30].
- Attribution to Higgsfield is not required [S30].

## What the user warrants

- The user must hold the rights to everything uploaded, including the
  name, likeness or voice of any person in it, with releases (Terms
  4.2) [S25]. Do not use an image of another person without their
  permission (5.3) [S30].
- The user is responsible for IP, trademark and likeness claims on
  output (5.1(ii)(b)) [S30]. Indemnity against third-party IP claims
  is on the Enterprise plan only [S30]. For a client who needs that
  cover, say so before the work starts.

## Training and data

- The Terms (4.4) let Higgsfield use content to train and improve its
  models; deleting the content or account stops use going forward,
  and Enterprise agreements exclude customer content from training
  [S30].
- The API docs add a console switch, "Exclude data from training",
  per account or organisation, off by default, covering inputs and
  outputs sent through the API; independent of retention [S21]. The
  help article does not mention it, so the two pages read
  differently: tell the client the switch exists, turn it on for
  sensitive clients, and record the date it was set [judgment].
- Outputs may not be used to train, fine-tune or distil any AI model,
  competing or not, except a model trained on the user's own inputs
  or with written permission (5.1(iii), 5.2(iv)) [S30][S25]. Do not
  feed outputs into LoRA or style training.
- Requests served by a third-party model maker are also under that
  maker's data policy [S20].

## Content marks and provenance

- Higgsfield may embed machine-readable watermarks, secure metadata
  or provenance signals such as C2PA Content Credentials so that
  outputs can be identified as AI-generated, and does not warrant that
  any is applied or persists (6.4) [S25].
- The user agrees not to remove, alter or obscure provenance signals
  or markings the company applies (section 5) [S25]. A re-encode that
  strips metadata is a grey area: keep the original file as the master
  and disclose AI generation per the compliance pack.
- A public check of a file's origin exists on the Higgsfield site
  ("Verify", higgsfield.ai/verify-content) for credentials and
  invisible watermarks; it advises using the original file, since
  edits, conversions and sharing may remove the markers [S113].

## Moderation and conduct

- Higgsfield may monitor, filter, refuse or remove content it finds
  objectionable or unlawful (6.1, 6.2) [S25]. `nsfw` is that filter
  seen from the API (errors-and-recovery.md).
- Contests, sweepstakes or barter run through the service itself need
  written consent; publishing generated work elsewhere is not
  restricted [S30].
- Reselling or hosting the service itself is barred; selling the
  outputs is not [S30].

## Finding, 2026-12-10: two readings to put to the owner (a business decision)

Higgsfield's own pages differ on two points. Each quote is under 25
words and cites its page.

1. Training on API data.
   - API docs [S21], https://docs.higgsfield.ai/docs/enterprise/
     model-training.md: an account may "exclude the inputs it submits
     and the outputs it generates through the API from the data used
     to train Higgsfield models".
   - Help article [S30], https://higgsfield.ai/creator-hub/help-center/
     account/who-owns-my-generations-and-can-i-use-them-commercially:
     "Yes, per Section 4.4, unless you're on an Enterprise agreement,
     where customer content isn't used for training." The way out
     there is to delete the content or the account.
   - Reading: the console switch is documented for the API; the
     Terms (4.4) and the article describe training use with an
     Enterprise exception. Which governs a non-Enterprise API client
     is not stated. Ask Higgsfield in writing; until then switch the
     opt-out on and treat client material as possibly used.
2. Commercial use by plan.
   - Pricing page [S35], https://higgsfield.ai/pricing: the feature
     "Commercial use" is included for Plus and Ultra and not for Free.
   - Help article [S30]: "The Terms of Use do not tie commercial use
     rights to a specific plan."
   - Reading: the Terms permit commercial use of outputs for all, and
     the pricing table lists it as a paid-plan feature; the API runs
     on a paid balance, so the API client is on the safe side. A
     free-plan output should not go into a client ad until confirmed.

## Licence check on every supplied photograph and badge

Asking the client for the file is not a licence check. Before any
supplied photograph, badge, seal, logo or artwork goes into a
request, an edit or a layer split:

1. Who made it, and is there a written licence or release that
   covers AI processing and the use planned (ad, print, web)?
   A photographer's file is licensed for named uses only [judgment].
2. Is a person in it, and is there a release, signed by that person, for this
   use?
3. Is the badge or seal a third party's mark (an authority, an
   award, a partner)? Only the holder's written permission lets it
   be placed or altered; never redraw one from memory.
4. Write the answers in the job record with the file hash. Any
   "no" or "do not know" holds the file until the client or counsel
   answers; nothing is submitted meanwhile.

## What to do for a client

1. State in the brief: AI-generated, Higgsfield, model name, date.
2. Keep prompt, references, request id, cost and file hash.
3. Real people, brands and marks appear only with consent and
   release (compliance pack). Never prompt for a named public figure
   or a rival's logo.
4. Where a client forbids training use, enable the opt-out and send a
   short `Hf-Expires-After` (files-and-retention.md).

## Traps

- Reading "no restriction on commercial use" as "a licence for any
  input": the user warrants rights in every input; a supplied photo or
  badge needs its own licence check (section above).
- Promising exclusivity: outputs are not exclusive.
- Assuming the credit plan page and the Terms agree on commercial use:
  they read differently (see the finding above); the owner decides,
  and a client with doubt gets a written answer from Higgsfield.
- Treating a content mark as the agency's disclosure: Higgsfield's
  mark and C2PA are not the client's own labelling duty.

## Choosing

- A client asks "do we own it": say what the Terms say (no claim by
  Higgsfield, rights survive cancellation, not exclusive) and send
  copyright questions to counsel.
- A paid ad on a platform: allowed by the Terms; the platform's own AI
  label rules and the compliance pack decide the label.
- A supplied photo or logo: licence check first; refuse when unclear.
- A sensitive client brief: no names or record ids in prompts; use the
  training opt-out setting where the console offers it and note it.
- Not suited: any claim that the Terms make a piece compliant or
  approved.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
