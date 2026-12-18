# w-gen-models: live quote run, 2026-12-18 (no charge)

`quote-run.mts` builds the requests with the real code and files its
output in `quote-run.json`. Nothing was generated.

| Clip or picture | Model | Quote |
| --- | --- | --- |
| 5 s 9:16 | Happy Wan, REST `POST /estimate/...` | rate text: 720p USD 0.10 a second; code reads USD 0.50 |
| 5 s 9:16 | Happy Wan, connector `estimate_video_cost` | 10 credits (USD 0.50) |
| 5 s 9:16 | Muse Video 2.0, connector `estimate_video_cost` | 5 credits (USD 0.25) |
| 1:1 | Nano Banana 3, connector `estimate_image_cost` | 0.5 credits (USD 0.025) |
| 1:1 | Nano Banana 3, our table (1K, 1120 tokens + text) | USD 0.0487 |

- Muse is not on `api.higgsfield.ai`: `GET /models` lists 118 rows,
  none Muse, and `POST /estimate/<name>` answers `model_not_found`
  (`restProbe` in the JSON). It is reached through the connector only.
- The connector's NB3 quote (0.5 credit) is below our table's estimate
  (USD 0.0487): the table is the safe cap; the Google relay bills tokens.
- Paid generation: none, awaiting "spend approved".
