# Playbook: check that every page leads to contact or buy

Trigger: a new build of a website, ours included, before `approve`.
Output: `cro-audit` ([template](../templates/cro-audit.md)).

## Inputs

- The built site, every page, in each language.
- `marketing-strategy`: the offer, the audience and the action wanted
  (enquire, book or buy).

## Steps

1. Name the action each page should lead to. Done when every page has
   one.
2. Walk every page on a phone first, then a laptop, as a stranger who
   arrived from an advert or a search. Note what you could not do.
3. On each page check the first screen
   ([first screen](../frameworks/message-match-and-first-screen.md)), the
   call to action ([CTA](../frameworks/calls-to-action.md)), any form
   ([forms](forms-and-lead-flows.md)), trust, friction and claims
   ([claims](../frameworks/claims-cross-check.md)).
4. Run the [Arabic review](arabic-reader-review.md) and the UAE checks
   ([uae.md](../uae.md)) where the client chose Arabic.
5. Write one finding per fault: page, language, device, what is there
   (quoted), the fix, and the owner: `web-developer` for the build,
   `copywriter` for words.
6. Give the verdict. Pass only when every page leads to its action with
   no open fault.
7. A returned fault is closed when its owner confirms it and you have
   looked at the new build.

## Decision rules

- A call to action that points nowhere, or a page with none, fails.
- A finding stands only with what you saw, quoted by page and place.
- Judge whether a visitor can act, not taste.
- A claim or legal text to change goes to the client's signer first.

## Failure modes

- Checking the home page only.
- Reviewing only the desktop English page.
- Prescribing a redesign when a fault fix would do.
