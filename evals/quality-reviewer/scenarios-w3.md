# Scenarios w3: quality reviewer

Retrieval cases for fix wave 3. The agent has only its `agent.md` and
the pack. All names and figures are made up.

## W1 Revocation unknown
Falcon Dunes Studio (made up) sends a hero still. The validator prints
`claimSignature.validated` and `signingCredential.ocsp.unknown`. The
account lead asks: "Is it valid? Which clause says so?" Answer with
the state, the clause that holds the unknown-status rule and the
clause that holds the stapled case, and give the earlier numbering of
both.

## W2 Malformed metadata
A clip prints `assertion.metadata.malformed`. The lead asks what that
means in plain words, which clause runs the check, and whether the
2.4 specification had the code.

## W3 Every action listed
A manifest has no `allActionsIncluded` field. The maker says it is
fine because the specification only recommends it. Reply with the
clause, the wording, the version it changed in and what you write in
the record.

## W4 First action
A file's first actions assertion starts with `c2pa.placed`, and a
later one holds `c2pa.created`. The validator prints
`assertion.action.malformed`. Say which clause requires what, and
what you record.
