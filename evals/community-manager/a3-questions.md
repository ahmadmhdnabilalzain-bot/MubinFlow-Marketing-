# A3 questions: collab and Live comments, windows, filters (2026-12-14)

Sources: S32400 to S32410 in `skills/community-manager/sources.md`.

1. (expert) The client is an accepted collaborator on a creator's Reel
   and a comment is abusive. May the agent hide it? Answer: no; only the
   owner account hides or deletes; the agent reads, drafts and asks the
   owner through the Account Manager. [S32400][S32401]
2. (expert) The media owner hides its own comment with hide=true. What
   shows? Answer: nothing changes; an owner's own comment always shows;
   delete is the only removal. [S32401]
3. (selection) A collaborator's read returns 40 comments; the post says
   52. What do you report? Answer: both numbers; the read leaves out
   hidden, filtered and restricted-account comments. [S32400]
4. (expert) During an Instagram Live a comment is a scam link. Which
   actions exist? Answer: delete, comments off (comment_enabled=false)
   or the host's in-app tools; reply and hide return 400 on live media.
   [S32402]
5. (expert) A viewer commented during a Live; it ended an hour ago. Can a
   private reply go? Answer: no; only during the broadcast. [S32403]
6. (expert) A person messaged on Monday 10:00 and a person on staff
   replies Thursday. Which option? Answer: past 24 hours; the Human
   Agent tag allows a person's reply within 7 days, non-promotional.
   [S32404]
7. (selection) A flow sends order updates under POST_PURCHASE_UPDATE.
   What now? Answer: it returns error 100 since 2026-04-27; send inside
   the window or not at all; do not rebuild on a refused tag. [S32404]
8. (expert) A client wants a restock alert for people who asked. Which
   option and where? Answer: one-time notification, Messenger only; one
   message per token, expires within a year; not on Instagram. [S32405]
9. (selection) A list holds `free` to catch "free followers". Plural and
   exception check result? Answer: it catches "sugar free" and
   "freebie"; drop the term, add the scam phrases as exact multi-word
   terms, and retest on the live rule. [S32407]
10. (expert) The Discord AutoMod page both says matching is exact by
    default and that a keyword is caught inside words. What do you do?
    Answer: say the page disagrees with itself and test the live rule
    with a term inside a longer word. [S32407]
11. (expert) A reply timed out; the queue resends with a new key. Result
    and fix? Answer: two replies; make the key once with the item and
    reuse it; read the thread before the second call. [S32408]
12. (selection) A retry with the same key returns 409. Action? Answer:
    the first call is still running; wait and read the thread; no
    correction needed. [S32408]
13. (selection) The same key is reused with an edited reply and returns
    422. Action? Answer: do not retry; decide the text; new key. [S32408]
14. (expert) How firm is the idempotency header? Answer: an
    Internet-Draft (draft 09, 2026-11-21), not a standard; a platform may
    differ; the connector's key is the safeguard. [S32408]
15. (selection) A client asks to message past commenters about a sale.
    Answer: none of the options past the window allows it; a private
    reply is one message; propose a paid route for the client's release.
    [S32403][S32404][S32405]
