# Trend detection, activation and analysis: index (unit L9)

Read this file to find the right method. Older files stay in
[SKILL.md](../../SKILL.md); the culture map is in
[library/g11/index.md](../g11/index.md).

## Detection (T2)

- [Platform lists, hashtags, Trends parameters](platform-trend-lists.md):
  read when a list or a Trends query starts a lead.
- [Trend statistics](trend-statistics.md): read before calling
  anything "rising"; baselines, z-score, EWMA, CUSUM, triangulation,
  voice and drivers.
- [Trend forecasting](trend-forecasting.md): read for decay,
  half-life, diffusion and the peak.
- [Read news, forums and groups](read-news-and-forums.md): playbook
  for origin, news stage and community view.

## Activation (T3)

- [Meme anatomy](meme-anatomy.md): template, slot, remix, decay.
- [Formats, paid boost and search capture](trend-formats-and-paid.md):
  what to make and when to spend.
- [Creator partnership](creator-trend-partnership.md): playbook
  (advice only, not a service we sell until talent signs up).
- [Trend effect and category map](trend-effect-and-category-map.md):
  what counts as proof; the rivals' map.
- [From trend to insight](trend-to-insight.md): playbook.

## Analysis methods (T4)

- [Semiotics](semiotics.md): read signs and codes.
- [Horizon scanning, PESTLE, scenarios](horizon-scanning.md).
- [Audience research methods](audience-research-methods.md).
- [Data storytelling and spreadsheets](data-storytelling-and-sheets.md).

## Playbook and example

- [Deep read of a candidate trend](playbook-deep-read-a-trend.md):
  steps, hand-in and gate.
- [Example: Hayat Padel Club](example-deep-read-hayat-padel.md): an
  invented club.

## Script

The check runs on your text (`scripts/check-trend-signal.mjs`): it
gives a verdict (rising, early-sign, watch, noise, tiny-base,
insufficient) with
z, ratio, EWMA, limit and CUSUM.
