# Code checks proof

Each [code] line of `clean-pool/websites/cheap-look.md` has one page that
breaks it and one that does not, measured on the rendered page. The gate
tests cover refusal, re-asking and the two-paid-makes stop.

Command: `node --import tsx --test tools/cheap-look.test.mjs
  tools/cheap-look-gate.test.mjs`

Output:

```
# tests 76
# pass 76
# fail 0
```
