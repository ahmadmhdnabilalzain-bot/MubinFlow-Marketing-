# Regulated-sector ads: route before you build

Verified: 2026-12-10

Use when a client is in health, finance, legal, education,
food or any sector with a regulator, or when copy makes a health, money
or outcome claim. The rules are in the
[compliance pack](../../compliance/SKILL.md); this file is the order of
work in the paid account. It states no rule as met and no approval as
given: the client's expert and the regulator decide.

## Order

1. Name the sector and the regime (mainland emirate or free zone).
   Done when the sector row in the compliance pre-flight check is
   chosen.
2. Open the sector file: healthcare advertising,
   financial promotion, education advertising, food and
   cosmetics, restricted categories; and the advertiser and creator
   permits file when a creator is used.
3. Get the approvals on record before any build: the regulator's
   advertising approval or permit number where the sector needs one,
   the client's named expert (doctor, licensed adviser) signing
   the claims. No record, no live ad ([SKILL](../SKILL.md)).
4. Write the claims list with the expert: allowed claims, banned
   words, required line (licence or permit number), no before-and-after
   or outcome promise where restricted. Copy and creative use only that
   list; the arabic-editor reviews Arabic ([Arabic copy](arabic-ad-copy.md)).
5. Check each platform's sector rule: Google restricted categories and
   customer-list limits in sensitive categories [S58]; Meta rules on
   health and personal attributes; platform policy files in the
   compliance pack. Done when each ad has a row: sector, platform
   rule, approval id.
6. Switch off automation that writes in the client's name (text
   customisation, AI Max text, Advantage+ enhancements) unless the
   expert approves the live variants
   ([automation controls](automation-controls.md)).
7. Targeting: no audience built on a sensitive attribute; customer
   lists only with consent on record ([audiences](audiences.md)).
8. Run the sign-off checklist; keep the approval ids in the build.
   The build record names, per ad: the regulator's approval id (or
   "none required, per the client's counsel"), the expert's name and
   the date they signed the claims list. An ad with either blank is
   not built live.

## Decision points

- Permit number needed in every ad: put it in the asset, the page and
  the creator's post.
- Expert unavailable: the ad waits; spend never starts.
- Release is never unconditional here: a client in a regulated sector (or
  one whose sector the product cannot tell) releases every public or paid
  piece itself, at every level. No standing release, level 2 or "let the
  expert decide" covers it; the request is queued for the client's person.
- Rival or comparative claim: the comparative file; usually refuse.
- A disapproval: fix once, one appeal
  ([disapproval](../playbooks/disapproval.md)).
- Unclear rule: escalate to the performance lead and say what is
  unclear; do not guess.

## Failure modes

- Building first, asking after.
- Letting an automation rewrite an approved claim.
- A creator post with an outcome claim the client's expert never saw.
- Permit number on the ad, missing on the page.

## Worked example: Sahaab Skin Clinic

Laser hair removal ads. Dr Reem signs a claims list: no "best", no
"guaranteed", no before-and-after, consultation by appointment. The
clinic's regulator approval is on record (Faisal supplies the
reference). Meta and Google rules checked; customer list not used;
Advantage+ enhancements off; Arabic reviewed; Dr Reem approves the live
ad on mobile in right-to-left. Only then is the `release_request` made, with
its `ref`; the clinic's own authorised user releases it, whatever the
switch says.
