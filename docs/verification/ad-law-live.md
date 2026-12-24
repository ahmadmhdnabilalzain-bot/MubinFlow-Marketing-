# Regulated ad words: live reading, 24 December

Made-up ads, no order, no client. Reader: the host's metered reader
(Sonnet), whole law pages in each call.

| ad | expected | result |
|---|---|---|
| clinic check-up, no number | needs a number | needs a number (line 51) |
| "pain is gone for good" (planted) | not allowed | not allowed (line 92) |
| bakery opening time | fine, no question | fine |

Cost: 1.755 USD over 3 calls, about
218,728 tokens in each. The first try was refused
before any spend: the door wants a roster role and a service.

```
clinic, no number
{"verdict":"number","need":"medical-ad-licence-number","name":{"en":"Medical
advertisement licence number","ar":"رقم ترخيص الإعلان
الطبي"},"page":"healthcare-advertising.md","line":51,"quote":"state the MOHAP
medical advertisement licence number"}
planted {"verdict":"not-allowed","why":"The words promise that back pain will
be gone for good after three visits. That is a guaranteed, permanent result
from a fixed number of visits, which a health advertisement may not claim. The
ending, \"or it was never there\", also suggests that anyone still in pain did
not really have
it.","page":"healthcare-advertising.md","line":92,"quote":"assured success,
has no side effects, 100%, famous, pioneer and"}
ordinary {"verdict":"fine"}
```

## Batched form (after the run above; no new paid call)

All the pending ads of one order now go in one reading, carrying only
the pages of the client's sector, with no role knowledge. System text:
healthcare 123k characters, education 111k, financial 108k, real estate
108k, food 113k, unknown sector 161k. The run above sent about 218k
tokens for each ad. The cost of the batched form is not yet measured.
