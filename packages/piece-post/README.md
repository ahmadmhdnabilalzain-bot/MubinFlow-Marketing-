# @payroll/marketing-piece-post

An approved piece to a scheduled post (LEDGER 4a, 4ez 11).

- `postPiece(piece, approval, slot, seams)` refuses unless the month
  is paid, the client's authorised user approved, and the file's
  sha-256 matches the approved one. It also refuses a missing cover, a
  caption over the network's limit (limits from delivery-profiles), a
  slot in the past and a piece already scheduled. Then it writes the
  caption, hashtags and alt text from the spec, schedules through the
  network's connector at the slot's Gulf time (UTC+4) and writes the
  log entry.
- `confirmPublished` adds the post address and time to the entry once
  the network says the post is public.
- `monthSlots` and `postMonth` schedule a month; one refusal stops
  that piece only.
- `recordedConnector` (Instagram, TikTok, YouTube) is for tests;
  `liveConnector` refuses everything until switched on.

No paid call and no key. The recorded adapters follow the networks'
rules as the profiles hold them, not a live reading.
