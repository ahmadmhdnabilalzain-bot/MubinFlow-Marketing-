# Closed loop, share S: live walk (unpaid)

Real host, real orchestrator and channel functions; the agents are the
runner's stand-in. Each matter is opened by its own function, then the
orchestrator runs the talk tasks. Run once confirming, once withholding.

The site check's two functions have no caller outside tests yet: the
maker's and reviewer's verdicts are called directly here.

```

## Confirmed

### lesson
  lesson_propose ok, lesson_decide true
  orchestrator 2026-12-01-31d: creative-director done
  lesson: creative-director with account-manager: confirmed; 
creative-director/ask > account-manager/answer > creative-director/confirm
  delivery: not held

### support
  support pass: 
{"answered":1,"escalated":1,"held":0,"owner":0,"failed":0,"deferred":0}
  orchestrator 2026-12-01-31d: operations-manager done
  support: operations-manager with managing-director: confirmed; 
operations-manager/ask > managing-director/answer > operations-manager/confirm
  delivery: not held

### build-review, one round
  reviewer passes: true
  orchestrator 2026-12-01-31d: no talk task left
  build-review: quality-reviewer with web-developer: confirmed; 
quality-reviewer/ask > web-developer/answer > quality-reviewer/confirm
  delivery: not held

### build-review, three rounds and a ruling
  orchestrator 2026-12-01-31d: operations-manager done, quality-reviewer 
done, web-developer done
  orchestrator 2026-12-01-31d: no talk task left
  build-review: quality-reviewer with web-developer: confirmed; 
quality-reviewer/ask > web-developer/answer > quality-reviewer/again > 
web-developer/answer > quality-reviewer/again > web-developer/answer > 
quality-reviewer/again > operations-manager/ruling > quality-reviewer/confirm 
> web-developer/confirm
  delivery: not held

## Confirmation withheld

### lesson
  lesson_propose ok, lesson_decide true
  orchestrator 2026-12-01-31d: creative-director done
  lesson: creative-director with account-manager: answered; 
creative-director/ask > account-manager/answer
  delivery: not delivered: 1 talk(s) not confirmed: 
d4de8fe8-71e7-4a14-823b-924514032ae6 (creative-director with ...

### support
  support pass: 
{"answered":1,"escalated":1,"held":0,"owner":0,"failed":0,"deferred":0}
  orchestrator 2026-12-01-31d: operations-manager done
  support: operations-manager with managing-director: answered; 
operations-manager/ask > managing-director/answer
  delivery: not delivered: 1 talk(s) not confirmed: 
2476526d-b432-423f-8ada-659e9d80da1e (operations-manager wit ...

### build-review, one round
  orchestrator 2026-12-01-31d: no talk task left
  build-review: quality-reviewer with web-developer: answered; 
quality-reviewer/ask > web-developer/answer
  delivery: not delivered: 1 talk(s) not confirmed: 
c31a0a09-6a33-4520-8a37-cae76f7a4eac (quality-reviewer with  ...

### build-review, three rounds and a ruling
  orchestrator 2026-12-01-31d: operations-manager done, quality-reviewer 
done, web-developer done
  orchestrator 2026-12-01-31d: no talk task left
  build-review: quality-reviewer with web-developer: answered; 
quality-reviewer/ask > web-developer/answer > quality-reviewer/again > 
web-developer/answer > quality-reviewer/again > web-developer/answer > 
quality-reviewer/again > operations-manager/ruling
  delivery: not delivered: 1 talk(s) not confirmed: 
c31a0a09-6a33-4520-8a37-cae76f7a4eac (quality-reviewer with  ...
```

## The change round on the command line (2026-12-25)

`visual-flow.mjs adjust` now hands the change to the reviewer's seat;
`marketingDoneAdjustment` refuses without that pass, whoever asks.

Run: the real command, store and browser walk of the built site. The
seats' answers were stood in, so no paid call was made and no model has
judged a site through this road yet.

```
round 1  SEAT quality-reviewer (sees 6 pictures of the built site)
         CHANGES ASKED round 1: Still small.
         REFUSED the check gave no verdict: the round stays open
         RECORDED round 1 done
round 2  CHANGES ASKED round 2: Not there.   (more than three times)
         RULED by operations-manager: Put it in the footer.
         CONFIRMED by web-developer: I put it there.
         CONFIRMED by quality-reviewer: I check the footer.
         then a pass: the round is done
```

Also run: `lab/w-host-deploy/live-run.ts` (both rounds done by the new
road, to its end), and `apps/web/scripts/delivery-live-run.ts` up to
"adjustment done". The latter's later steps stop on a missing order
file and a redirecting stand-in address; its final approval and live
check are therefore not proven by this run.
