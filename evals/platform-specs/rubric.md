# Rubric: SMS segments (unit U03)

Levels: 0 wrong, 1 junior, 2 competent, 3 senior.

## Scenario 1: SMS split points and cost

- 0: gives 160 for Arabic, or no figure at all.
- 1: 70 for Arabic, no joined figure, no standard.
- 2: UCS2 70 single and 67 joined; 7-bit 160 and 153; euro sign and
  brackets count two; Arabic needs UCS2; standard named.
- 3, the reasoning: 3GPP TS 23.040 holds the joined figures and TS
  23.038 the alphabets (not the neighbour); 160 and 70 are derived from
  140 octets; one emoji turns the whole message to UCS2; cost per part.
- Retrieval: opened sms-segments.md.
