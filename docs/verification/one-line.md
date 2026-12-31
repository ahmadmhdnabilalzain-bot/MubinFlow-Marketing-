# One line a turn, not one mark (31 December 2026)

Thirteen lines of `org/intake` hold two or more questions as written, so
they could not be asked word for word. A reply that declares one line now
passes when the marks stand in that line's own words. Run through the
real chat engine with a scripted agent, no model:
`packages/marketing/tests/marketing/services/intake-one-line.test.ts`.

| Reply | Declared | Result |
|---|---|---|
| the domain line word for word | domain | shown |
| the same and "And what do you sell?" | domain | sent back |
| the domain line's words | offer | sent back |
| the domain line's words | domain, offer | sent back |

Red before the mend: the first row (sent back though it is one line).
