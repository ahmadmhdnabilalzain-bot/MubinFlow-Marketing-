# W-DOOR live proof (LEDGER 4tz, 4ui)

One claude-seat call for a non-website service, through the door:

    node tools/claude-seat.mjs --model claude-sonnet-5-5 --job
    INT-w-door-proof --step caption-live-proof --role copywriter
    --service social-content --work caption

- Line: `usage-live.jsonl` (pending and ok lines): pool services
  `["social-content"]`, 2 segments, `delivered: true`, rules
  version cc3236d76fa4.
- Cost: expected USD 0.5813, actual USD 0.5710 (98% of expected; the
  cold write of the door's prefix, about 340 KB of rules).
- Answer: `seat-answer.md`.

One batch call through the same gateway (`POST /v1/messages/batches`):
the request left carrying the pool in its request's params
(`delivered: true`, services `["social-content"]`), and Anthropic
answered 401, because this session holds no API key for
api.anthropic.com. The batch ran no model call, so cost is USD 0.
A completed batch needs a key in the environment; see the report.

Council sitting size (creative-director, characters): all six services
664,009; one service 342,031.
