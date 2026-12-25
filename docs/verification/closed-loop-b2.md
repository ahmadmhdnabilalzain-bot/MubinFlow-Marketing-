# Closed loop, share B, second part: an alarm sent up

One walk on 25 December 2026 through the real orchestrator and tool host,
with the runner's stand-in (unpaid). `raiseAlarm` and `escalateAlarms`
are the worker service's own. The alarm is of the feedback rounds, so it
holds delivery. The last line is the sentence the delivery and close
gates use; no delivery was called.

```
CONFIRM true: sent up 1
ran: operations-manager: alarm_answer; account-manager: talk_close
state: confirmed
  account-manager ask: rounds-limit/copy:k1: copy:k1: 2 of 2 rounds used.
  operations-manager answer: The last round is used; I have asked sales for new
    scope.
  account-manager confirm: Seen; I tell the client.
delivery hold: none
CONFIRM false: sent up 1
ran: operations-manager: alarm_answer
state: answered
  account-manager ask: rounds-limit/copy:k1: copy:k1: 2 of 2 rounds used.
  operations-manager answer: The last round is used; I have asked sales for new
    scope.
delivery hold: not delivered: 1 talk(s) not confirmed:
    4e1d6091-823c-43ae-8e1c-e152378c20fe
    (account-manager with operations-manager,
    job not told, waits for account-manager)
```
