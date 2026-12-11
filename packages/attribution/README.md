# attribution

Data-driven attribution over journeys: Markov chain removal effect and
Shapley value, beside first, last, linear and time-decay touch.

Method read from DP6/Marketing-Attribution-Models (Apache-2.0); the code
is our own. No code was copied.

Attribution shows contribution, not cause. For cause, use a lift test
(`packages/lift`).

- Shapley is exact and capped at 14 channels.
- Coalition value is the conversion value of journeys that touched only
  channels inside the coalition.
- Markov credit is the removal effect, scaled to total conversion value.
