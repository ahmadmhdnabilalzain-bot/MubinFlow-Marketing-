# Idempotency keys: when a request is sent twice

> Part of the ads management service (LEDGER 4uo), not content creation.

Read 2026-12-14. The header is an Internet-Draft (draft 09, 2026-11-21),
not yet a standard: a platform may use its own rule. [S32408]

## When to use

Use before any program sends a reply, a hide or a message, and when a
call timed out, returned 5xx, or was sent again by a queue. The
connector's `reply` already needs a key; this file says what a key must
be and what each answer means.

## Rules

1. Reading is safe to repeat. Sending, hiding, deleting and messaging
   change a client's live account: POST and PATCH are not idempotent by
   method, so each carries a key. [S32408]
2. One key for one intended action, made once, kept for every retry of
   that action. A new key on a retry sends a second reply. [S32408]
3. Never reuse a key with a different body: a changed word is a new
   action and needs a new key. [S32408]
4. A random identifier (UUID) is advised. A readable key such as
   `item-id:action` is allowed but can be guessed. [S32408]
5. The key lives as long as the platform keeps it; the draft leaves the
   time to the service. If the service publishes none, treat a retry
   after a day as a new action and check the thread first [judgment].
6. Reading the answer to a retry: [S32408]
   - same key, first call done: the reply is the first one's result.
     The connector says "replay"; the platform was not called again.
   - same key, first call still running: 409. No fix needed; wait and
     read the thread.
   - same key, different body: 422. Do not retry. Decide which text
     is meant, with a new key.
   - key missing where required: 400. Add one.
   - 401, 403, 429, 5xx: follow the platform's own page.
7. A timeout is not a failure. Before the second call read the thread
   (rule 1): if our reply is there, log it and stop.
8. The Meta send and private-reply pages read today state no key
   field; the connector's key is the safeguard. [S32404][S32403]

## Steps (the retry check)

1. A send failed or timed out. Read the thread. Done when you can say
   whether our text appears.
2. Text appears: log "sent, confirmed on thread". No retry.
3. Text absent: resend with the same key and the same body.
4. 422 or a changed body: new key, and a log line saying why.
5. Two retries without a result: stop, log, tell the Account Manager
   [judgment]. A flood of resends is a stop rule.

## Worked case

A reply to a complaint timed out at 14:02. The queue resends at 14:03
with a new key because the key was made per attempt. The customer sees
two replies. Fix: the key is made once with the item (`rim-2705-002`
plus a random part) and reused. With one key, the 14:03 call returns
the first result and nothing is posted twice.

## Failure modes

- A key made per attempt, so each retry is a new action.
- The same key on an edited reply: 422 or a silent replay of the old
  text; check the thread for which text went out.
- Assuming a draft header is honoured by a platform.
